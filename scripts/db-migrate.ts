/**
 * Menjalankan migrasi database website memakai user owner.
 *
 * Laptop : npm run db:migrate (membaca DATABASE_OWNER_URL dari .env.local)
 * Server : dijalankan otomatis oleh deploy.sh di dalam container web
 *          (node migrate.mjs, URL dibaca dari file /run/secrets/web_db_owner_url).
 */
import { readFileSync } from "node:fs";
import { createDb } from "../src/db/create-db";
import { migrateToLatest } from "../src/db/migrate";

function ownerUrl(): string {
  const file = process.env.DATABASE_OWNER_URL_FILE;
  if (file) return readFileSync(file, "utf8").trim();
  const url = process.env.DATABASE_OWNER_URL;
  if (url) return url;
  throw new Error(
    "DATABASE_OWNER_URL (atau DATABASE_OWNER_URL_FILE) belum diisi.",
  );
}

async function main() {
  const db = createDb(ownerUrl(), {
    max: 1,
    applicationName: "fourease-web-migrate",
  });
  try {
    const result = await migrateToLatest(db);
    const done = result.results ?? [];
    if (done.length === 0) {
      console.log("Migrasi: sudah terbaru, tidak ada yang dijalankan.");
    }
    for (const item of done) {
      console.log(`Migrasi ${item.migrationName}: ${item.status}`);
    }
  } finally {
    await db.destroy();
  }
}

main().catch((error) => {
  console.error(
    "Migrasi GAGAL:",
    error instanceof Error ? error.message : error,
  );
  process.exit(1);
});
