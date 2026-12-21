import { Migrator, type MigrationResultSet } from "kysely/migration";
import type { Db } from "./create-db";
import { migrations } from "./migrations";
import { WEB_SCHEMA } from "./roles";

function migrator(db: Db): Migrator {
  return new Migrator({
    db,
    provider: { getMigrations: async () => migrations },
    migrationTableSchema: WEB_SCHEMA,
  });
}

/**
 * Jalankan migrasi yang belum jalan. Harus memakai koneksi user owner.
 * Kysely memakai kunci, jadi dua proses tidak bisa bermigrasi bersamaan.
 */
export async function migrateToLatest(db: Db): Promise<MigrationResultSet> {
  const result = await migrator(db).migrateToLatest();
  if (result.error) {
    throw result.error instanceof Error
      ? result.error
      : new Error(String(result.error));
  }
  return result;
}

/** Nama migrasi yang belum dijalankan. */
export async function pendingMigrations(db: Db): Promise<string[]> {
  const all = await migrator(db).getMigrations();
  return all.filter((m) => m.executedAt === undefined).map((m) => m.name);
}
