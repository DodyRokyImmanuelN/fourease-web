import { sql, type Kysely } from "kysely";
import kebijakanPrivasi from "../../content/seed/kebijakan-privasi-v2.json";

/**
 * Kebijakan Privasi versi ringkas, sekaligus menyebut Meta Pixel. Ditambahkan
 * sebagai versi baru; versi lama tetap ada di riwayat admin.
 */
const NOTE = "Diringkas dan ditambah penggunaan Meta Pixel";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function up(db: Kysely<any>): Promise<void> {
  await sql`
    INSERT INTO web.page_versions (page_slug, content, note)
    VALUES ('kebijakan-privasi', ${JSON.stringify(kebijakanPrivasi.doc)}::jsonb, ${NOTE})
  `.execute(db);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function down(db: Kysely<any>): Promise<void> {
  await sql`
    DELETE FROM web.page_versions
    WHERE page_slug = 'kebijakan-privasi' AND note = ${NOTE} AND created_by IS NULL
  `.execute(db);
}
