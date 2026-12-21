import { sql, type Kysely } from "kysely";
import faq from "../../content/seed/faq.json";
import kebijakanPrivasi from "../../content/seed/kebijakan-privasi.json";
import syaratKetentuan from "../../content/seed/syarat-ketentuan.json";

/**
 * Konten website: portofolio (beserta galeri), artikel, halaman legal dengan
 * riwayat versi, dan FAQ. Juga tanda "wajib ganti password" untuk akun baru.
 * Halaman legal dan FAQ diisi dengan konten yang sudah tayang sebelumnya.
 */
const SLUG = `CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80)`;

const statements = [
  `ALTER TABLE web.admin_users
     ADD COLUMN must_change_password boolean NOT NULL DEFAULT false`,

  // ---------- Portofolio ----------
  `CREATE TABLE web.projects (
     id uuid PRIMARY KEY DEFAULT uuidv7(),
     slug text NOT NULL UNIQUE ${SLUG},
     title text NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
     summary text NOT NULL CHECK (length(summary) BETWEEN 1 AND 300),
     category text NOT NULL CHECK (category IN ('website', 'aplikasi', 'sistem-internal')),
     industry text NOT NULL DEFAULT '' CHECK (length(industry) <= 60),
     project_type text NOT NULL DEFAULT '' CHECK (length(project_type) <= 60),
     year integer CHECK (year BETWEEN 1990 AND 2100),
     is_concept boolean NOT NULL DEFAULT false,
     challenge text NOT NULL DEFAULT '' CHECK (length(challenge) <= 4000),
     solution text NOT NULL DEFAULT '' CHECK (length(solution) <= 4000),
     features jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(features) = 'array'),
     -- RESTRICT: gambar yang masih dipakai tidak bisa dihapus dari Media.
     cover_media_id uuid REFERENCES web.media (id) ON DELETE RESTRICT,
     featured boolean NOT NULL DEFAULT false,
     sort_order integer NOT NULL DEFAULT 0,
     status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
     published_at timestamptz,
     created_by uuid REFERENCES web.admin_users (id) ON DELETE SET NULL,
     updated_by uuid REFERENCES web.admin_users (id) ON DELETE SET NULL,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now(),
     CHECK (status = 'draft' OR cover_media_id IS NOT NULL)
   )`,
  `CREATE TRIGGER projects_updated_at BEFORE UPDATE ON web.projects
     FOR EACH ROW EXECUTE FUNCTION web.set_updated_at()`,
  `CREATE INDEX projects_public_idx ON web.projects (status, sort_order, published_at DESC)`,
  `CREATE TABLE web.project_images (
     project_id uuid NOT NULL REFERENCES web.projects (id) ON DELETE CASCADE,
     media_id uuid NOT NULL REFERENCES web.media (id) ON DELETE RESTRICT,
     position integer NOT NULL CHECK (position >= 0),
     PRIMARY KEY (project_id, media_id)
   )`,

  // ---------- Artikel ----------
  `CREATE TABLE web.articles (
     id uuid PRIMARY KEY DEFAULT uuidv7(),
     slug text NOT NULL UNIQUE ${SLUG},
     title text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
     excerpt text NOT NULL DEFAULT '' CHECK (length(excerpt) <= 300),
     content jsonb NOT NULL DEFAULT '{"type":"doc","content":[]}'::jsonb,
     cover_media_id uuid REFERENCES web.media (id) ON DELETE RESTRICT,
     status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
     published_at timestamptz,
     author_id uuid REFERENCES web.admin_users (id) ON DELETE SET NULL,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TRIGGER articles_updated_at BEFORE UPDATE ON web.articles
     FOR EACH ROW EXECUTE FUNCTION web.set_updated_at()`,
  `CREATE INDEX articles_public_idx ON web.articles (status, published_at DESC)`,

  // ---------- Halaman legal (riwayat versi) ----------
  `CREATE TABLE web.pages (
     slug text PRIMARY KEY CHECK (slug IN ('kebijakan-privasi', 'syarat-ketentuan')),
     title text NOT NULL CHECK (length(title) BETWEEN 1 AND 120)
   )`,
  `CREATE TABLE web.page_versions (
     id uuid PRIMARY KEY DEFAULT uuidv7(),
     page_slug text NOT NULL REFERENCES web.pages (slug) ON DELETE CASCADE,
     content jsonb NOT NULL,
     note text NOT NULL DEFAULT '' CHECK (length(note) <= 200),
     created_by uuid REFERENCES web.admin_users (id) ON DELETE SET NULL,
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE INDEX page_versions_page_idx ON web.page_versions (page_slug, created_at DESC)`,
  // Riwayat versi tidak bisa diubah atau dihapus oleh website: versi lama tetap
  // bisa ditunjukkan kalau ditanya kebijakan mana yang berlaku pada tanggal tertentu.
  `REVOKE UPDATE, DELETE ON web.page_versions FROM web_app`,
  `REVOKE INSERT, UPDATE, DELETE ON web.pages FROM web_app`,

  // ---------- FAQ ----------
  `CREATE TABLE web.faqs (
     id uuid PRIMARY KEY DEFAULT uuidv7(),
     question text NOT NULL CHECK (length(question) BETWEEN 1 AND 300),
     answer text NOT NULL CHECK (length(answer) BETWEEN 1 AND 2000),
     position integer NOT NULL DEFAULT 0,
     published boolean NOT NULL DEFAULT true,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TRIGGER faqs_updated_at BEFORE UPDATE ON web.faqs
     FOR EACH ROW EXECUTE FUNCTION web.set_updated_at()`,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function up(db: Kysely<any>): Promise<void> {
  for (const statement of statements) {
    await sql.raw(statement).execute(db);
  }

  // Konten yang sudah tayang menjadi versi pertama.
  const legal = [
    {
      slug: "kebijakan-privasi",
      title: "Kebijakan Privasi",
      seed: kebijakanPrivasi,
    },
    {
      slug: "syarat-ketentuan",
      title: "Syarat & Ketentuan",
      seed: syaratKetentuan,
    },
  ];
  for (const page of legal) {
    await sql`INSERT INTO web.pages (slug, title) VALUES (${page.slug}, ${page.title})`.execute(
      db,
    );
    await sql`
      INSERT INTO web.page_versions (page_slug, content, note, created_at)
      VALUES (${page.slug}, ${JSON.stringify(page.seed.doc)}::jsonb,
              'Versi awal dari website', '2026-12-19T00:00:00+07:00')
    `.execute(db);
  }
  for (const [index, item] of faq.entries()) {
    await sql`
      INSERT INTO web.faqs (question, answer, position)
      VALUES (${item.question}, ${item.answer}, ${index + 1})
    `.execute(db);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function down(db: Kysely<any>): Promise<void> {
  for (const table of [
    "faqs",
    "page_versions",
    "pages",
    "articles",
    "project_images",
    "projects",
  ]) {
    await sql.raw(`DROP TABLE IF EXISTS web.${table}`).execute(db);
  }
  await sql
    .raw(
      `ALTER TABLE web.admin_users DROP COLUMN IF EXISTS must_change_password`,
    )
    .execute(db);
}
