import { existsSync } from "node:fs";
import path from "node:path";
import EmbeddedPostgres from "embedded-postgres";

/**
 * Postgres 18 lokal tanpa Docker, untuk test dan development.
 * Tidak dipakai di server; di server Postgres jalan sebagai container.
 */
export type LocalPostgres = {
  superuserUrl: string;
  stop: () => Promise<void>;
};

export async function startLocalPostgres(options: {
  dataDir: string;
  port: number;
  persistent: boolean;
}): Promise<LocalPostgres> {
  const password = "postgres-local-only";
  const server = new EmbeddedPostgres({
    databaseDir: options.dataDir,
    user: "postgres",
    password,
    port: options.port,
    persistent: options.persistent,
    initdbFlags: ["--encoding=UTF8", "--locale=C", "--data-checksums"],
    onLog: () => {},
    onError: () => {},
  });

  // Folder data yang sudah ada (mode persistent) tidak diinisialisasi ulang.
  if (!existsSync(path.join(options.dataDir, "PG_VERSION"))) {
    await server.initialise();
  }
  await server.start();

  return {
    superuserUrl: `postgres://postgres:${password}@127.0.0.1:${options.port}/postgres`,
    stop: () => server.stop(),
  };
}
