import { audit } from "@/auth/service";
import type { Db } from "@/db/create-db";
import type { ProjectCategory, PublishStatus } from "@/db/schema";
import { CATEGORIES } from "./constants";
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

export { CATEGORIES } from "./constants";

export type ProjectInput = {
  title: string;
  slug: string;
  summary: string;
  category: string;
  industry: string;
  projectType: string;
  year: string;
  isConcept: boolean;
  challenge: string;
  solution: string;
  features: string;
  coverMediaId: string;
  galleryIds: string[];
  featured: boolean;
  sortOrder: string;
  status: string;
};

export type AdminProject = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: ProjectCategory;
  industry: string;
  projectType: string;
  year: number | null;
  isConcept: boolean;
  challenge: string;
  solution: string;
  features: string[];
  coverMediaId: string | null;
  galleryIds: string[];
  featured: boolean;
  sortOrder: number;
  status: PublishStatus;
  publishedAt: Date | null;
  updatedAt: Date;
};

export type PublicProject = {
  slug: string;
  title: string;
  summary: string;
  category: ProjectCategory;
  industry: string;
  projectType: string;
  year: number | null;
  isConcept: boolean;
  challenge: string;
  solution: string;
  features: string[];
  featured: boolean;
  cover: PublicImage | null;
  gallery: PublicImage[];
};

function validate(input: ProjectInput) {
  const title = cleanText(input.title, "Judul", { min: 1, max: 120 });
  const slug = checkSlug(input.slug);
  const summary = cleanText(input.summary, "Ringkasan", { min: 1, max: 300 });
  const category = CATEGORIES.find((c) => c.value === input.category)?.value;
  if (!category) throw new ContentInputError("Pilih kategori proyek.");
  const year = input.year.trim() === "" ? null : Number(input.year);
  if (year !== null && (!Number.isInteger(year) || year < 1990 || year > 2100))
    throw new ContentInputError("Tahun tidak valid.");
  const sortOrder = input.sortOrder.trim() === "" ? 0 : Number(input.sortOrder);
  if (!Number.isInteger(sortOrder) || Math.abs(sortOrder) > 10_000)
    throw new ContentInputError("Urutan harus angka bulat.");
  const status: PublishStatus =
    input.status === "published" ? "published" : "draft";
  const coverMediaId = isUuid(input.coverMediaId) ? input.coverMediaId : null;
  if (status === "published" && !coverMediaId)
    throw new ContentInputError("Pilih gambar sampul sebelum menerbitkan.");
  const galleryIds = [...new Set(input.galleryIds.filter(isUuid))].slice(0, 20);
  const features = input.features
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
  if (features.length > 20)
    throw new ContentInputError("Fitur utama maksimal 20 baris.");
  if (features.some((f) => f.length > 200))
    throw new ContentInputError("Satu fitur maksimal 200 karakter.");
  return {
    title,
    slug,
    summary,
    category,
    industry: cleanText(input.industry, "Industri", { max: 60 }),
    project_type: cleanText(input.projectType, "Jenis proyek", { max: 60 }),
    year,
    is_concept: input.isConcept,
    challenge: cleanText(input.challenge, "Tantangan", {
      max: 4000,
      multiline: true,
    }),
    solution: cleanText(input.solution, "Solusi", {
      max: 4000,
      multiline: true,
    }),
    features,
    cover_media_id: coverMediaId,
    galleryIds,
    featured: input.featured,
    sort_order: sortOrder,
    status,
  };
}

export async function saveProject(
  db: Db,
  input: {
    id?: string;
    data: ProjectInput;
    userId: string | null;
    ip?: string | null;
  },
): Promise<string> {
  const v = validate(input.data);
  await assertMediaExists(
    db,
    [v.cover_media_id, ...v.galleryIds].filter((id): id is string => !!id),
  );
  return withUniqueSlug(() =>
    db.transaction().execute(async (trx) => {
      const values = {
        slug: v.slug,
        title: v.title,
        summary: v.summary,
        category: v.category,
        industry: v.industry,
        project_type: v.project_type,
        year: v.year,
        is_concept: v.is_concept,
        challenge: v.challenge,
        solution: v.solution,
        features: JSON.stringify(v.features),
        cover_media_id: v.cover_media_id,
        featured: v.featured,
        sort_order: v.sort_order,
        status: v.status,
        updated_by: input.userId,
      };
      let id: string;
      if (input.id) {
        const current = await trx
          .selectFrom("projects")
          .select(["published_at"])
          .where("id", "=", input.id)
          .executeTakeFirst();
        if (!current) throw new ContentInputError("Proyek tidak ditemukan.");
        await trx
          .updateTable("projects")
          .set({
            ...values,
            published_at:
              v.status === "published"
                ? (current.published_at ?? new Date())
                : current.published_at,
          })
          .where("id", "=", input.id)
          .execute();
        id = input.id;
      } else {
        const row = await trx
          .insertInto("projects")
          .values({
            ...values,
            created_by: input.userId,
            published_at: v.status === "published" ? new Date() : null,
          })
          .returning("id")
          .executeTakeFirstOrThrow();
        id = row.id;
      }
      await trx
        .deleteFrom("project_images")
        .where("project_id", "=", id)
        .execute();
      if (v.galleryIds.length > 0) {
        await trx
          .insertInto("project_images")
          .values(
            v.galleryIds.map((mediaId, position) => ({
              project_id: id,
              media_id: mediaId,
              position,
            })),
          )
          .execute();
      }
      await audit(trx, {
        userId: input.userId,
        action: input.id ? "project.updated" : "project.created",
        target: v.slug,
        detail: { status: v.status },
        ip: input.ip ?? null,
      });
      return id;
    }),
  );
}

export async function deleteProject(
  db: Db,
  input: { id: string; userId: string; ip?: string | null },
): Promise<boolean> {
  const row = await db
    .deleteFrom("projects")
    .where("id", "=", input.id)
    .returning("slug")
    .executeTakeFirst();
  if (!row) return false;
  await audit(db, {
    userId: input.userId,
    action: "project.deleted",
    target: row.slug,
    ip: input.ip ?? null,
  });
  return true;
}

export async function listProjectsAdmin(db: Db) {
  return db
    .selectFrom("projects")
    .select([
      "id",
      "slug",
      "title",
      "status",
      "featured",
      "sort_order",
      "is_concept",
      "updated_at",
    ])
    .orderBy("sort_order")
    .orderBy("created_at", "desc")
    .execute();
}

export async function getProjectAdmin(
  db: Db,
  id: string,
): Promise<AdminProject | null> {
  if (!isUuid(id)) return null;
  const row = await db
    .selectFrom("projects")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();
  if (!row) return null;
  const gallery = await db
    .selectFrom("project_images")
    .select("media_id")
    .where("project_id", "=", id)
    .orderBy("position")
    .execute();
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    category: row.category,
    industry: row.industry,
    projectType: row.project_type,
    year: row.year,
    isConcept: row.is_concept,
    challenge: row.challenge,
    solution: row.solution,
    features: row.features,
    coverMediaId: row.cover_media_id,
    galleryIds: gallery.map((g) => g.media_id),
    featured: row.featured,
    sortOrder: row.sort_order,
    status: row.status,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

/** Semua proyek yang sudah terbit, lengkap dengan gambar, untuk halaman publik. */
export async function listPublishedProjects(db: Db): Promise<PublicProject[]> {
  const rows = await db
    .selectFrom("projects as p")
    .leftJoin("media as m", "m.id", "p.cover_media_id")
    .select([
      "p.id",
      "p.slug",
      "p.title",
      "p.summary",
      "p.category",
      "p.industry",
      "p.project_type",
      "p.year",
      "p.is_concept",
      "p.challenge",
      "p.solution",
      "p.features",
      "p.featured",
      "m.file_name",
      "m.alt",
      "m.width",
      "m.height",
    ])
    .where("p.status", "=", "published")
    .orderBy("p.sort_order")
    .orderBy("p.published_at", "desc")
    .execute();
  if (rows.length === 0) return [];
  const images = await db
    .selectFrom("project_images as pi")
    .innerJoin("media as m", "m.id", "pi.media_id")
    .select(["pi.project_id", "m.file_name", "m.alt", "m.width", "m.height"])
    .where(
      "pi.project_id",
      "in",
      rows.map((r) => r.id),
    )
    .orderBy("pi.position")
    .execute();
  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    category: row.category,
    industry: row.industry,
    projectType: row.project_type,
    year: row.year,
    isConcept: row.is_concept,
    challenge: row.challenge,
    solution: row.solution,
    features: row.features,
    featured: row.featured,
    cover: imageFromRow(row),
    gallery: images
      .filter((image) => image.project_id === row.id)
      .map((image) => imageFromRow(image))
      .filter((image): image is PublicImage => image !== null),
  }));
}
