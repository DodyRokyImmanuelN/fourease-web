import { sql, type Kysely } from "kysely";

/**
 * Menghapus nama kota dari Syarat & Ketentuan. Berangkat dari versi terakhir di
 * database, jadi suntingan yang sudah dibuat lewat admin tetap terbawa.
 */
const NOTE = "Menghapus penyebutan lokasi";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function up(db: Kysely<any>): Promise<void> {
  await sql`
    INSERT INTO web.page_versions (page_slug, content, note)
    SELECT page_slug,
           replace(
             replace(
               content::text,
               ' yang berkedudukan di Pekanbaru, Riau, selaku',
               ' selaku'
             ),
             'Pengadilan Negeri Pekanbaru',
             'pengadilan negeri yang berwenang'
           )::jsonb,
           ${NOTE}
    FROM (
      SELECT page_slug, content
      FROM web.page_versions
      WHERE page_slug = 'syarat-ketentuan'
      ORDER BY created_at DESC, id DESC
      LIMIT 1
    ) AS terakhir
    WHERE content::text LIKE '%Pekanbaru%'
  `.execute(db);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function down(db: Kysely<any>): Promise<void> {
  await sql`
    DELETE FROM web.page_versions
    WHERE page_slug = 'syarat-ketentuan' AND note = ${NOTE} AND created_by IS NULL
  `.execute(db);
}
