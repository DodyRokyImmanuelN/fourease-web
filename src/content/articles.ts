import { audit } from "@/auth/service";
import type { Db } from "@/db/create-db";
import type { PublishStatus } from "@/db/schema";
import {
  ContentInputError,
  assertMediaExists,
  checkSlug,
  cleanText,
  imageFromRow,
  isUuid,
  withUniqueSlug,
  type PublicImage,
} from "./common";
import {
  isEmptyDoc,
  mediaFilesIn,
  readingMinutes,
  sanitizeDoc,
  type Doc,
} from "./doc";

export type ArticleInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: Doc;
  coverMediaId: string;
  status: string;
};

export type AdminArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: Doc;
  coverMediaId: string | null;
  status: PublishStatus;
  publishedAt: Date | null;
  updatedAt: Date;
};

export type PublicArticleCard = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: Date;
  readingMinutes: number;
  cover: PublicImage | null;
};

export type PublicArticle = PublicArticleCard & {
  content: Doc;
  authorName: string | null;
  updatedAt: Date;
};

async function assertContentMedia(db: Db, doc: Doc) {
  const files = mediaFilesIn(doc);
  if (files.length === 0) return;
  const found = await db
    .selectFrom("media")
    .select("file_name")
    .where("file_name", "in", files)
    .execute();
  if (found.length !== files.length)
    throw new ContentInputError(
      "Ada gambar di dalam tulisan yang sudah tidak ada di Media.",
    );
}

export async function saveArticle(
  db: Db,
  input: {
    id?: string;
    data: ArticleInput;
    userId: string;
    ip?: string | null;
  },
): Promise<string> {
  const title = cleanText(input.data.title, "Judul", { min: 1, max: 160 });
  const slug = checkSlug(input.data.slug);
  const excerpt = cleanText(input.data.excerpt, "Ringkasan", { max: 300 });
  const content = sanitizeDoc(input.data.content);
  const status: PublishStatus =
    input.data.status === "published" ? "published" : "draft";
  const coverMediaId = isUuid(input.data.coverMediaId)
    ? input.data.coverMediaId
    : null;
  if (status === "published") {
    if (isEmptyDoc(content))
      throw new ContentInputError("Isi tulisan masih kosong.");
    if (!excerpt)
      throw new ContentInputError(
        "Isi ringkasan sebelum menerbitkan (tampil di daftar artikel dan Google).",
      );
  }
  if (coverMediaId) await assertMediaExists(db, [coverMediaId]);
  await assertContentMedia(db, content);

  return withUniqueSlug(async () => {
    const values = {
      slug,
      title,
      excerpt,
      content: JSON.stringify(content),
      cover_media_id: coverMediaId,
      status,
    };
    let id: string;
    if (input.id) {
      const current = await db
        .selectFrom("articles")
        .select("published_at")
        .where("id", "=", input.id)
        .executeTakeFirst();
      if (!current) throw new ContentInputError("Artikel tidak ditemukan.");
      await db
        .updateTable("articles")
        .set({
          ...values,
          published_at:
            status === "published"
              ? (current.published_at ?? new Date())
              : current.published_at,
        })
        .where("id", "=", input.id)
        .execute();
      id = input.id;
    } else {
      const row = await db
        .insertInto("articles")
        .values({
          ...values,
          author_id: input.userId,
          published_at: status === "published" ? new Date() : null,
        })
        .returning("id")
        .executeTakeFirstOrThrow();
      id = row.id;
    }
    await audit(db, {
      userId: input.userId,
      action: input.id ? "article.updated" : "article.created",
      target: slug,
      detail: { status },
      ip: input.ip ?? null,
    });
    return id;
  });
}

export async function deleteArticle(
  db: Db,
  input: { id: string; userId: string; ip?: string | null },
): Promise<boolean> {
  const row = await db
    .deleteFrom("articles")
    .where("id", "=", input.id)
    .returning("slug")
    .executeTakeFirst();
  if (!row) return false;
  await audit(db, {
    userId: input.userId,
    action: "article.deleted",
    target: row.slug,
    ip: input.ip ?? null,
  });
  return true;
}

export async function listArticlesAdmin(db: Db) {
  return db
    .selectFrom("articles as a")
    .leftJoin("admin_users as u", "u.id", "a.author_id")
    .select([
      "a.id",
      "a.slug",
      "a.title",
      "a.status",
      "a.published_at",
      "a.updated_at",
      "u.name as author_name",
    ])
    .orderBy("a.updated_at", "desc")
    .execute();
}

export async function getArticleAdmin(
  db: Db,
  id: string,
): Promise<AdminArticle | null> {
  if (!isUuid(id)) return null;
  const row = await db
    .selectFrom("articles")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: sanitizeDoc(row.content),
    coverMediaId: row.cover_media_id,
    status: row.status,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

function publicQuery(db: Db) {
  return db
    .selectFrom("articles as a")
    .leftJoin("media as m", "m.id", "a.cover_media_id")
    .leftJoin("admin_users as u", "u.id", "a.author_id")
    .select([
      "a.slug",
      "a.title",
      "a.excerpt",
      "a.content",
      "a.published_at",
      "a.updated_at",
      "m.file_name",
      "m.alt",
      "m.width",
      "m.height",
      "u.name as author_name",
    ])
    .where("a.status", "=", "published")
    .where("a.published_at", "is not", null);
}

type PublicRow = {
  slug: string;
  title: string;
  excerpt: string;
  content: unknown;
  published_at: Date | null;
  updated_at: Date;
  file_name: string | null;
  alt: string | null;
  width: number | null;
  height: number | null;
  author_name: string | null;
};

function toPublic(row: PublicRow): PublicArticle {
  const content = sanitizeDoc(row.content);
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    publishedAt: row.published_at!,
    updatedAt: row.updated_at,
    readingMinutes: readingMinutes(content),
    cover: imageFromRow(row),
    content,
    authorName: row.author_name,
  };
}

/** Semua artikel terbit, terbaru dulu. Isi lengkap tidak ikut di daftar. */
export async function listPublishedArticles(
  db: Db,
): Promise<PublicArticleCard[]> {
  const rows = await publicQuery(db)
    .orderBy("a.published_at", "desc")
    .execute();
  return rows.map((row) => {
    const article = toPublic(row);
    return {
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      publishedAt: article.publishedAt,
      readingMinutes: article.readingMinutes,
      cover: article.cover,
    };
  });
}

export async function getPublishedArticle(
  db: Db,
  slug: string,
): Promise<PublicArticle | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const row = await publicQuery(db)
    .where("a.slug", "=", slug)
    .executeTakeFirst();
  return row ? toPublic(row) : null;
}
