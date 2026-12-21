import "server-only";
import { createDb, type Db } from "@/db/create-db";

// Satu pool koneksi per proses. Disimpan di globalThis supaya hot reload saat
// development tidak membuat pool baru setiap file berubah.
const globalForDb = globalThis as unknown as { fourease_db?: Db };

/** Koneksi database website (user aplikasi). Error jelas kalau DATABASE_URL belum diisi. */
export function getDb(): Db {
  if (globalForDb.fourease_db) return globalForDb.fourease_db;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL belum diisi. Di laptop jalankan `npm run db:dev`, di server jalankan deploy/web-db-bootstrap.sh.",
    );
  }
  globalForDb.fourease_db = createDb(url, { max: 5 });
  return globalForDb.fourease_db;
}
