import { chmod, mkdtemp, rm } from "node:fs/promises";
import net from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { bootstrapWebDatabase, urlFor } from "./bootstrap";
import { createDb, type Db } from "./create-db";
import { startLocalPostgres } from "./local-postgres";
import { migrateToLatest } from "./migrate";
import { WEB_APP_ROLE, WEB_DATABASE, WEB_OWNER_ROLE } from "./roles";

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => {
        if (address && typeof address === "object") resolve(address.port);
        else reject(new Error("Tidak dapat port kosong"));
      });
    });
  });
}

/**
 * Untuk test: Postgres sementara yang disiapkan persis seperti di server
 * (user owner + app, semua migrasi jalan). db memakai user aplikasi.
 */
export async function startTestDatabase(): Promise<{
  db: Db;
  ownerUrl: string;
  appUrl: string;
  stop: () => Promise<void>;
}> {
  const tempRoot = await mkdtemp(path.join(tmpdir(), "fourease-web-test-"));
  if (process.getuid?.() === 0) await chmod(tempRoot, 0o777);
  const pgLocal = await startLocalPostgres({
    dataDir: path.join(tempRoot, "data"),
    port: await freePort(),
    persistent: false,
  });
  const ownerPassword = "test-owner-password-123";
  const appPassword = "test-app-password-1234";
  await bootstrapWebDatabase({
    superuserUrl: pgLocal.superuserUrl,
    database: WEB_DATABASE,
    ownerPassword,
    appPassword,
  });
  const ownerUrl = urlFor(
    pgLocal.superuserUrl,
    WEB_DATABASE,
    WEB_OWNER_ROLE,
    ownerPassword,
  );
  const appUrl = urlFor(
    pgLocal.superuserUrl,
    WEB_DATABASE,
    WEB_APP_ROLE,
    appPassword,
  );
  const owner = createDb(ownerUrl, { max: 1 });
  await migrateToLatest(owner);
  await owner.destroy();

  const db = createDb(appUrl, { max: 3 });
  return {
    db,
    ownerUrl,
    appUrl,
    stop: async () => {
      await db.destroy();
      await pgLocal.stop();
      await rm(tempRoot, { recursive: true, force: true });
    },
  };
}
