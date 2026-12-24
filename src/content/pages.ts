import { audit } from "@/auth/service";
import type { Db } from "@/db/create-db";
import { ContentInputError, cleanText, isUuid } from "./common";
import { isEmptyDoc, sanitizeDoc, type Doc } from "./doc";
import kebijakanPrivasi from "./seed/kebijakan-privasi-v2.json";
import syaratKetentuan from "./seed/syarat-ketentuan.json";

/** seed dan seedDate dipakai kalau database tidak bisa dibaca. */
export const LEGAL_PAGES = {
  "kebijakan-privasi": {
    title: "Kebijakan Privasi",
    seed: kebijakanPrivasi,
    seedDate: new Date("2026-12-24T00:00:00+07:00"),
  },
  "syarat-ketentuan": {
    title: "Syarat & Ketentuan",
    seed: syaratKetentuan,
    seedDate: new Date("2026-12-24T00:00:00+07:00"),
  },
} as const;

export type LegalSlug = keyof typeof LEGAL_PAGES;

export function isLegalSlug(value: string): value is LegalSlug {
  return Object.hasOwn(LEGAL_PAGES, value);
}

export type PageVersion = {
  id: string;
  content: Doc;
  note: string;
  createdAt: Date;
  authorName: string | null;
};

export async function currentVersion(
  db: Db,
  slug: LegalSlug,
): Promise<PageVersion | null> {
  const row = await db
    .selectFrom("page_versions as v")
    .leftJoin("admin_users as u", "u.id", "v.created_by")
    .select(["v.id", "v.content", "v.note", "v.created_at", "u.name"])
    .where("v.page_slug", "=", slug)
    .orderBy("v.created_at", "desc")
    .orderBy("v.id", "desc")
    .executeTakeFirst();
  return row
    ? {
        id: row.id,
        content: sanitizeDoc(row.content),
        note: row.note,
        createdAt: row.created_at,
        authorName: row.name,
      }
    : null;
}

export async function listVersions(db: Db, slug: LegalSlug) {
  return db
    .selectFrom("page_versions as v")
    .leftJoin("admin_users as u", "u.id", "v.created_by")
    .select(["v.id", "v.note", "v.created_at", "u.name as author_name"])
    .where("v.page_slug", "=", slug)
    .orderBy("v.created_at", "desc")
    .orderBy("v.id", "desc")
    .execute();
}

export async function getVersion(
  db: Db,
  slug: LegalSlug,
  id: string,
): Promise<PageVersion | null> {
  if (!isUuid(id)) return null;
  const row = await db
    .selectFrom("page_versions as v")
    .leftJoin("admin_users as u", "u.id", "v.created_by")
    .select(["v.id", "v.content", "v.note", "v.created_at", "u.name"])
    .where("v.page_slug", "=", slug)
    .where("v.id", "=", id)
    .executeTakeFirst();
  return row
    ? {
        id: row.id,
        content: sanitizeDoc(row.content),
        note: row.note,
        createdAt: row.created_at,
        authorName: row.name,
      }
    : null;
}

/** Simpan isi baru sebagai versi baru. Versi lama tidak pernah diubah. */
export async function saveVersion(
  db: Db,
  input: {
    slug: LegalSlug;
    content: Doc;
    note: string;
    userId: string;
    ip?: string | null;
  },
): Promise<string> {
  const content = sanitizeDoc(input.content);
  if (isEmptyDoc(content)) throw new ContentInputError("Isi halaman kosong.");
  const note = cleanText(input.note, "Catatan perubahan", {
    min: 1,
    max: 200,
  });
  const row = await db
    .insertInto("page_versions")
    .values({
      page_slug: input.slug,
      content: JSON.stringify(content),
      note,
      created_by: input.userId,
    })
    .returning("id")
    .executeTakeFirstOrThrow();
  await audit(db, {
    userId: input.userId,
    action: "page.updated",
    target: input.slug,
    detail: { note },
    ip: input.ip ?? null,
  });
  return row.id;
}
