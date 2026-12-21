import { sql, type Kysely } from "kysely";

/**
 * Pustaka gambar. File disimpan di folder media (volume Docker), tabel ini
 * menyimpan data pendukungnya. Nama file acak dan tidak bisa ditebak.
 */
const statements = [
  `CREATE TABLE web.media (
     id uuid PRIMARY KEY DEFAULT uuidv7(),
     file_name text NOT NULL UNIQUE
       CHECK (file_name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.webp$'),
     original_name text NOT NULL CHECK (length(original_name) BETWEEN 1 AND 255),
     alt text NOT NULL DEFAULT '' CHECK (length(alt) <= 300),
     width integer NOT NULL CHECK (width > 0),
     height integer NOT NULL CHECK (height > 0),
     size_bytes integer NOT NULL CHECK (size_bytes > 0),
     uploaded_by uuid REFERENCES web.admin_users (id) ON DELETE SET NULL,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE INDEX media_created_idx ON web.media (created_at DESC)`,
  `CREATE TRIGGER media_updated_at BEFORE UPDATE ON web.media
     FOR EACH ROW EXECUTE FUNCTION web.set_updated_at()`,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function up(db: Kysely<any>): Promise<void> {
  for (const statement of statements) {
    await sql.raw(statement).execute(db);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function down(db: Kysely<any>): Promise<void> {
  await sql.raw(`DROP TABLE IF EXISTS web.media`).execute(db);
}
