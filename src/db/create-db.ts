import { Kysely, PostgresDialect } from "kysely";
import pg from "pg";
import type { Database } from "./schema";

export type Db = Kysely<Database>;

/** Buat koneksi Kysely ke Postgres. Dipakai website, skrip migrasi, dan test. */
export function createDb(
  connectionString: string,
  options: { max?: number; applicationName?: string } = {},
): Db {
  const pool = new pg.Pool({
    connectionString,
    max: options.max ?? 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    application_name: options.applicationName ?? "fourease-web",
  });
  return new Kysely<Database>({ dialect: new PostgresDialect({ pool }) });
}
