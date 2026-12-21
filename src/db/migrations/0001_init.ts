import { sql, type Kysely } from "kysely";

/**
 * Fondasi schema "web": izin bawaan untuk user aplikasi dan fungsi bantu.
 * Migrasi yang sudah dijalankan di server TIDAK BOLEH diedit.
 * Perubahan berikutnya dibuat sebagai file migrasi baru.
 */
const statements = [
  `CREATE SCHEMA IF NOT EXISTS web`,
  `REVOKE ALL ON SCHEMA web FROM PUBLIC`,
  `GRANT USAGE ON SCHEMA web TO web_app`,

  // Tabel dan sequence yang dibuat owner setelah ini otomatis bisa dipakai user aplikasi.
  // User aplikasi tidak bisa membuat, mengubah, atau menghapus tabel.
  `ALTER DEFAULT PRIVILEGES IN SCHEMA web
     GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO web_app`,
  `ALTER DEFAULT PRIVILEGES IN SCHEMA web
     GRANT USAGE, SELECT ON SEQUENCES TO web_app`,

  // Mengisi kolom updated_at otomatis setiap baris diubah.
  `CREATE FUNCTION web.set_updated_at() RETURNS trigger
   LANGUAGE plpgsql AS $$
   BEGIN
     NEW.updated_at := now();
     RETURN NEW;
   END $$`,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function up(db: Kysely<any>): Promise<void> {
  for (const statement of statements) {
    await sql.raw(statement).execute(db);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function down(db: Kysely<any>): Promise<void> {
  await sql.raw(`DROP FUNCTION IF EXISTS web.set_updated_at()`).execute(db);
}
