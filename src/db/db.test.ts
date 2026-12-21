// @vitest-environment node
import { chmod, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { sql } from "kysely";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { bootstrapWebDatabase, urlFor } from "./bootstrap";
import { createDb } from "./create-db";
import { startLocalPostgres, type LocalPostgres } from "./local-postgres";
import { migrateToLatest, pendingMigrations } from "./migrate";
import { migrations } from "./migrations";
import { WEB_APP_ROLE, WEB_DATABASE, WEB_OWNER_ROLE } from "./roles";

const OWNER_PW = "owner-password-for-test";
const APP_PW = "app-password-for-test!";

let pgLocal: LocalPostgres;
let tempRoot: string;
let ownerUrl: string;
let appUrl: string;

async function query(url: string, text: string) {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    return await client.query(text);
  } finally {
    await client.end();
  }
}

beforeAll(async () => {
  tempRoot = await mkdtemp(path.join(tmpdir(), "fourease-web-db-"));
  // initdb membuat folder data sendiri di dalam folder induk ini. Kalau test jalan
  // sebagai root (misalnya di container), Postgres jalan sebagai user lain dan
  // perlu izin menulis ke folder induk.
  if (process.getuid?.() === 0) await chmod(tempRoot, 0o777);
  pgLocal = await startLocalPostgres({
    dataDir: path.join(tempRoot, "data"),
    port: 15_000 + Math.floor(Math.random() * 5_000),
    persistent: false,
  });
  const options = {
    superuserUrl: pgLocal.superuserUrl,
    database: WEB_DATABASE,
    ownerPassword: OWNER_PW,
    appPassword: APP_PW,
  };
  await bootstrapWebDatabase(options);
  // Dijalankan dua kali: harus aman diulang.
  await bootstrapWebDatabase(options);
  ownerUrl = urlFor(
    pgLocal.superuserUrl,
    WEB_DATABASE,
    WEB_OWNER_ROLE,
    OWNER_PW,
  );
  appUrl = urlFor(pgLocal.superuserUrl, WEB_DATABASE, WEB_APP_ROLE, APP_PW);
}, 120_000);

afterAll(async () => {
  await pgLocal?.stop();
  await rm(tempRoot, { recursive: true, force: true });
});

describe("database website", () => {
  it("migrasi jalan sekali, lalu tidak ada yang tertunda", async () => {
    const owner = createDb(ownerUrl, { max: 1 });
    try {
      const all = Object.keys(migrations).sort();
      expect(all[0]).toBe("0001_init");
      expect(await pendingMigrations(owner)).toEqual(all);
      const first = await migrateToLatest(owner);
      expect(first.results?.map((r) => [r.migrationName, r.status])).toEqual(
        all.map((name) => [name, "Success"]),
      );
      const second = await migrateToLatest(owner);
      expect(second.results).toEqual([]);
      expect(await pendingMigrations(owner)).toEqual([]);
    } finally {
      await owner.destroy();
    }
  });

  it("user aplikasi bisa baca-tulis tabel buatan owner, tapi tidak bisa mengubah struktur", async () => {
    await query(
      ownerUrl,
      "create table web.contoh (id int primary key, isi text)",
    );

    const app = createDb(appUrl, { max: 1 });
    try {
      await sql`insert into contoh (id, isi) values (1, 'halo')`.execute(app);
      const rows = await sql<{ isi: string }>`select isi from contoh`.execute(
        app,
      );
      expect(rows.rows).toEqual([{ isi: "halo" }]);

      await expect(
        sql`create table web.liar (id int)`.execute(app),
      ).rejects.toThrow(/permission denied/);
      await expect(sql`drop table web.contoh`.execute(app)).rejects.toThrow(
        /must be owner|permission denied/,
      );
      // Catatan migrasi hanya untuk owner.
      await expect(
        sql`select * from web.kysely_migration`.execute(app),
      ).rejects.toThrow(/permission denied/);
    } finally {
      await app.destroy();
    }
  });

  it("schema public terkunci dan password salah ditolak", async () => {
    await expect(
      query(appUrl, "create table public.liar (id int)"),
    ).rejects.toThrow(/permission denied/);
    const wrong = urlFor(
      pgLocal.superuserUrl,
      WEB_DATABASE,
      WEB_APP_ROLE,
      "password-yang-salah-sekali",
    );
    await expect(query(wrong, "select 1")).rejects.toThrow(
      /password authentication failed/,
    );
  });
});
