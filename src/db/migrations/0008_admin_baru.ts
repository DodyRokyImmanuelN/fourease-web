import { sql, type Kysely } from "kysely";

/**
 * Admin baru: simpan otomatis ke kolom draft (yang tayang tidak berubah sampai
 * diterbitkan), tempat sampah supaya hapus bisa diurungkan, dan satu proyek
 * pilihan untuk beranda. Semua kolom punya nilai bawaan, jadi website versi lama
 * tetap jalan selama pergantian container.
 */
const statements = [
  ...["articles", "projects"].flatMap((table) => [
    `ALTER TABLE web.${table}
       ADD COLUMN draft jsonb CHECK (draft IS NULL OR jsonb_typeof(draft) = 'object'),
       ADD COLUMN revision integer NOT NULL DEFAULT 0,
       ADD COLUMN trash jsonb CHECK (trash IS NULL OR status = 'draft'),
       ADD COLUMN trashed_at timestamptz`,
  ]),
  // updated_at ikut berubah saat draft tersimpan otomatis, jadi tanggal
  // perubahan yang dilihat Google dicatat terpisah.
  `ALTER TABLE web.articles ADD COLUMN live_updated_at timestamptz`,
  `ALTER TABLE web.articles DISABLE TRIGGER articles_updated_at`,
  `UPDATE web.articles SET live_updated_at = updated_at WHERE status = 'published'`,
  `ALTER TABLE web.articles ENABLE TRIGGER articles_updated_at`,

  `ALTER TABLE web.projects ADD COLUMN on_home boolean NOT NULL DEFAULT false`,
  `CREATE UNIQUE INDEX projects_on_home_idx ON web.projects (on_home) WHERE on_home`,
  `UPDATE web.projects SET on_home = true
     WHERE slug = 'erp-gudang-ekspor-impor' AND status = 'published'`,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function up(db: Kysely<any>): Promise<void> {
  for (const statement of statements) {
    await sql.raw(statement).execute(db);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function down(db: Kysely<any>): Promise<void> {
  for (const statement of [
    `ALTER TABLE web.projects DROP COLUMN on_home`,
    `ALTER TABLE web.articles DROP COLUMN live_updated_at`,
    ...["articles", "projects"].map(
      (table) => `ALTER TABLE web.${table}
        DROP COLUMN draft, DROP COLUMN revision,
        DROP COLUMN trash, DROP COLUMN trashed_at`,
    ),
  ]) {
    await sql.raw(statement).execute(db);
  }
}
