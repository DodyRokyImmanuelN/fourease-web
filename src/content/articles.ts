import { sql } from "kysely";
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
import { slugify } from "./constants";
import {
  freeSlug,
  likePattern,
  lockRevision,
  paging,
  reader,
  temporarySlug,
  updateDraft,
  type Actor,
  type AdminList,
  type ListOptions,
  type SavedDraft,
} from "./drafts";
import {
  excerptFrom,
  isEmptyDoc,
  mediaFilesIn,
  readingMinutes,
  sanitizeDoc,
  trimDoc,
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

/** Isi yang disunting di admin. Boleh belum lengkap. */
export type ArticleDraft = {
  title: string;
  slug: string;
  excerpt: string;
  content: Doc;
  coverMediaId: string | null;
};

export type ArticleEditorData = {
  id: string;
  revision: number;
  live: boolean;
  changed: boolean;
  /** Alamat versi yang tayang, untuk tautan "Lihat di website". */
  liveSlug: string | null;
  draft: ArticleDraft;
};

export function cleanArticleDraft(raw: unknown): ArticleDraft {
  const read = reader(raw);
  let content: Doc;
  try {
    content = trimDoc(sanitizeDoc(read.raw.content));
  } catch (error) {
    throw new ContentInputError(
      error instanceof Error ? error.message : "Isi tulisan tidak valid.",
    );
  }
  return {
    title: read.text("title", 160),
    slug: slugify(read.text("slug", 200)),
    excerpt: read.text("excerpt", 300),
    content,
    coverMediaId: read.id("coverMediaId"),
  };
}

type EditorRow = {
  slug: string;
  title: string;
  excerpt: string;
  content: unknown;
  cover_media_id: string | null;
};

const liveArticle = (row: EditorRow): ArticleDraft => ({
  title: row.title,
  slug: row.slug,
  excerpt: row.excerpt,
  content: trimDoc(sanitizeDoc(row.content)),
  coverMediaId: row.cover_media_id,
});

export function missingInArticle(draft: ArticleDraft): string[] {
  return [
    draft.title.trim() ? null : "judul",
    draft.coverMediaId ? null : "foto sampul",
    isEmptyDoc(draft.content) ? "isi tulisan" : null,
  ].filter((item) => item !== null);
}

export async function getArticleEditor(
  db: Db,
  id: string,
): Promise<ArticleEditorData | null> {
  if (!isUuid(id)) return null;
  const row = await db
    .selectFrom("articles")
    .selectAll()
    .where("id", "=", id)
    .where("trash", "is", null)
    .executeTakeFirst();
  if (!row) return null;
  const live = row.status === "published";
  return {
    id: row.id,
    revision: row.revision,
    live,
    changed: live && row.draft !== null,
    liveSlug: live ? row.slug : null,
    draft: row.draft ? cleanArticleDraft(row.draft) : liveArticle(row),
  };
}

export async function saveArticleDraft(
  db: Db,
  input: { id?: string; revision: number; draft: unknown; actor: Actor },
): Promise<SavedDraft> {
  const draft = cleanArticleDraft(input.draft);
  if (!input.id) {
    const row = await db
      .insertInto("articles")
      .values({
        slug: temporarySlug(),
        title: draft.title.trim() || "Belum ada judul",
        draft: JSON.stringify(draft),
        author_id: input.actor.userId,
      })
      .returning(["id", "revision", "slug"])
      .executeTakeFirstOrThrow();
    await audit(db, {
      userId: input.actor.userId,
      action: "article.created",
      target: draft.title || row.slug,
      ip: input.actor.ip ?? null,
    });
    return { id: row.id, revision: row.revision, changed: true };
  }
  const current = await getArticleRow(db, input.id);
  return updateDraft(db, "articles", {
    id: input.id,
    revision: input.revision,
    draft,
    live: current?.status === "published" ? liveArticle(current) : null,
  });
}

async function getArticleRow(db: Db, id: string) {
  if (!isUuid(id)) return undefined;
  return db
    .selectFrom("articles")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();
}

/** Terbitkan isi draft. Alamat dan ringkasan yang kosong diisi otomatis. */
export async function publishArticle(
  db: Db,
  input: { id: string; revision: number; actor: Actor },
): Promise<string> {
  return db.transaction().execute(async (trx) => {
    await lockRevision(trx, "articles", input);
    const data = await getArticleEditor(trx, input.id);
    if (!data) throw new ContentInputError("Artikel tidak ditemukan.");
    const { draft } = data;
    const missing = missingInArticle(draft);
    if (missing.length > 0)
      throw new ContentInputError(`Belum lengkap: ${missing.join(", ")}.`);
    const slug =
      draft.slug && !draft.slug.startsWith("draf-")
        ? draft.slug
        : await freeSlug(trx, "articles", slugify(draft.title), input.id);
    await saveArticle(trx, {
      id: input.id,
      userId: input.actor.userId,
      ip: input.actor.ip,
      data: {
        ...draft,
        slug,
        excerpt:
          draft.excerpt.trim() || excerptFrom(draft.content) || draft.title,
        coverMediaId: draft.coverMediaId ?? "",
        status: "published",
      },
    });
    await trx
      .updateTable("articles")
      .set({
        draft: null,
        revision: input.revision + 1,
        live_updated_at: new Date(),
      })
      .where("id", "=", input.id)
      .execute();
    return slug;
  });
}

export async function listArticlesAdmin(
  db: Db,
  options: ListOptions,
): Promise<AdminList> {
  const title = sql<string>`coalesce(a.draft->>'title', a.title)`;
  let base = db.selectFrom("articles as a").where("a.trash", "is", null);
  if (options.status === "terbit")
    base = base.where("a.status", "=", "published");
  if (options.status === "draf")
    base = base.where((eb) =>
      eb.or([eb("a.status", "=", "draft"), eb("a.draft", "is not", null)]),
    );
  if (options.query?.trim())
    base = base.where(title, "ilike", likePattern(options.query));
  const count = await base
    .select((eb) => eb.fn.countAll<string>().as("n"))
    .executeTakeFirstOrThrow();
  const { offset, ...info } = paging(Number(count.n), options);
  const rows = await base
    .leftJoin("media as m", (join) =>
      join.on(
        sql<boolean>`m.id = CASE WHEN a.draft IS NULL THEN a.cover_media_id
          ELSE (a.draft->>'coverMediaId')::uuid END`,
      ),
    )
    .selectAll("a")
    .select("m.file_name")
    .orderBy(sql`coalesce(a.published_at, a.updated_at)`, "desc")
    .orderBy("a.id", "desc")
    .limit(options.perPage)
    .offset(offset)
    .execute();
  return {
    ...info,
    items: rows.map((row) => {
      const live = row.status === "published";
      const draft = row.draft ? cleanArticleDraft(row.draft) : liveArticle(row);
      return {
        id: row.id,
        title: draft.title,
        slug: row.slug,
        live,
        changed: live && row.draft !== null,
        missing: missingInArticle(draft),
        cover: row.file_name ? `/media/${row.file_name}` : null,
        updatedAt: row.updated_at,
        publishedAt: live ? row.published_at : null,
      };
    }),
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
      sql<Date>`coalesce(a.live_updated_at, a.updated_at)`.as("updated_at"),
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
