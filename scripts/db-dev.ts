/**
 * Database lokal untuk development di laptop, tanpa Docker.
 * Menyalakan Postgres 18 di folder .local-db (port 5433), menyiapkan user dan
 * database website, menjalankan migrasi, lalu menunggu sampai Ctrl+C.
 *
 * Jalankan: npm run db:dev   (biarkan terminal ini terbuka selama development)
 */
import path from "node:path";
import { bootstrapWebDatabase, urlFor } from "../src/db/bootstrap";
import { createDb } from "../src/db/create-db";
import { startLocalPostgres } from "../src/db/local-postgres";
import { migrateToLatest } from "../src/db/migrate";
import { WEB_APP_ROLE, WEB_DATABASE, WEB_OWNER_ROLE } from "../src/db/roles";

// Hanya untuk laptop. Password server dibuat acak oleh web-db-bootstrap.sh.
const OWNER_PASSWORD = "web-owner-local-only";
const APP_PASSWORD = "web-app-local-only-pw";
const PORT = 5433;

async function main() {
  const pgLocal = await startLocalPostgres({
    dataDir: path.resolve(".local-db"),
    port: PORT,
    persistent: true,
  });
  await bootstrapWebDatabase({
    superuserUrl: pgLocal.superuserUrl,
    database: WEB_DATABASE,
    ownerPassword: OWNER_PASSWORD,
    appPassword: APP_PASSWORD,
  });
  const ownerUrl = urlFor(
    pgLocal.superuserUrl,
    WEB_DATABASE,
    WEB_OWNER_ROLE,
    OWNER_PASSWORD,
  );
  const appUrl = urlFor(
    pgLocal.superuserUrl,
    WEB_DATABASE,
    WEB_APP_ROLE,
    APP_PASSWORD,
  );

  const owner = createDb(ownerUrl, { max: 1 });
  const result = await migrateToLatest(owner);
  await owner.destroy();
  for (const item of result.results ?? []) {
    console.log(`Migrasi ${item.migrationName}: ${item.status}`);
  }

  console.log(
    [
      "",
      `Postgres lokal jalan di port ${PORT}. Pastikan .env.local berisi:`,
      "",
      `DATABASE_URL=${appUrl}`,
      `DATABASE_OWNER_URL=${ownerUrl}`,
      "",
      "Biarkan terminal ini terbuka. Tekan Ctrl+C untuk mematikan database.",
    ].join("\n"),
  );

  const shutdown = async () => {
    await pgLocal.stop();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
