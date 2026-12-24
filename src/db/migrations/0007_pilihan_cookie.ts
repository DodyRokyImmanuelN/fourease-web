import { sql, type Kysely } from "kysely";

/**
 * Kebijakan Privasi menyebut pilihan Terima/Tolak cookie. Berangkat dari versi
 * terakhir di database supaya suntingan lewat admin tetap terbawa.
 */
const NOTE = "Menyebut pilihan cookie";
const OLD = "Anda dapat menonaktifkan cookie melalui pengaturan browser.";
const NEW =
  "Cookie ini baru aktif setelah Anda memilih Terima, dan pilihan itu bisa diubah kapan saja lewat Pengaturan cookie di bagian bawah halaman.";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function up(db: Kysely<any>): Promise<void> {
  await sql`
    INSERT INTO web.page_versions (page_slug, content, note)
    SELECT page_slug, replace(content::text, ${OLD}, ${NEW})::jsonb, ${NOTE}
    FROM (
      SELECT page_slug, content
      FROM web.page_versions
      WHERE page_slug = 'kebijakan-privasi'
      ORDER BY created_at DESC, id DESC
      LIMIT 1
    ) AS terakhir
    WHERE strpos(content::text, ${OLD}) > 0
  `.execute(db);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function down(db: Kysely<any>): Promise<void> {
  await sql`
    DELETE FROM web.page_versions
    WHERE page_slug = 'kebijakan-privasi' AND note = ${NOTE} AND created_by IS NULL
  `.execute(db);
}
