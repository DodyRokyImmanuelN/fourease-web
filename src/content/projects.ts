import { sql } from "kysely";
import { audit } from "@/auth/service";
import type { Db } from "@/db/create-db";
import type { ProjectCategory, PublishStatus } from "@/db/schema";
import { CATEGORIES, slugify } from "./constants";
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
  type AdminListItem,
  type ListOptions,
  type SavedDraft,
} from "./drafts";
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
  onHome: boolean;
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

/** Pakai transaksi yang sedang berjalan kalau ada (saat menerbitkan). */
function inTransaction<T>(db: Db, task: (trx: Db) => Promise<T>): Promise<T> {
  return db.isTransaction ? task(db) : db.transaction().execute(task);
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
    inTransaction(db, async (trx) => {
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

/** Isi yang disunting di admin. Boleh belum lengkap. */
export type ProjectDraft = {
  title: string;
  slug: string;
  summary: string;
  category: ProjectCategory;
  industry: string;
  projectType: string;
  year: string;
  isConcept: boolean;
  challenge: string;
  solution: string;
  features: string[];
  coverMediaId: string | null;
  galleryIds: string[];
};

export type ProjectEditorData = {
  id: string;
  revision: number;
  live: boolean;
  changed: boolean;
  liveSlug: string | null;
  onHome: boolean;
  draft: ProjectDraft;
};

export function cleanProjectDraft(raw: unknown): ProjectDraft {
  const read = reader(raw);
  return {
    title: read.text("title", 120),
    slug: slugify(read.text("slug", 200)),
    summary: read.text("summary", 300),
    category:
      CATEGORIES.find((c) => c.value === read.raw.category)?.value ?? "website",
    industry: read.text("industry", 60),
    projectType: read.text("projectType", 60),
    year: read.text("year", 4),
    isConcept: read.raw.isConcept === true,
    challenge: read.text("challenge", 4000, true),
    solution: read.text("solution", 4000, true),
    features: read
      .list("features")
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.replace(/\s+/g, " ").trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 20),
    coverMediaId: read.id("coverMediaId"),
    galleryIds: [
      ...new Set(
        read
          .list("galleryIds")
          .filter((id): id is string => typeof id === "string" && isUuid(id)),
      ),
    ].slice(0, 20),
  };
}

export function missingInProject(draft: ProjectDraft): string[] {
  return [
    draft.title.trim() ? null : "judul",
    draft.summary.trim() ? null : "kalimat singkat",
    draft.coverMediaId ? null : "foto sampul",
  ].filter((item) => item !== null);
}

async function projectRow(db: Db, id: string) {
  if (!isUuid(id)) return null;
  const row = await db
    .selectFrom("projects")
    .selectAll()
    .where("id", "=", id)
    .where("trash", "is", null)
    .executeTakeFirst();
  if (!row) return null;
  const gallery = await db
    .selectFrom("project_images")
    .select("media_id")
    .where("project_id", "=", id)
    .orderBy("position")
    .execute();
  const live: ProjectDraft = {
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    category: row.category,
    industry: row.industry,
    projectType: row.project_type,
    year: row.year ? String(row.year) : "",
    isConcept: row.is_concept,
    challenge: row.challenge,
    solution: row.solution,
    features: row.features,
    coverMediaId: row.cover_media_id,
    galleryIds: gallery.map((g) => g.media_id),
  };
  return { row, live };
}

export async function getProjectEditor(
  db: Db,
  id: string,
): Promise<ProjectEditorData | null> {
  const found = await projectRow(db, id);
  if (!found) return null;
  const { row } = found;
  const live = row.status === "published";
  return {
    id: row.id,
    revision: row.revision,
    live,
    changed: live && row.draft !== null,
    liveSlug: live ? row.slug : null,
    onHome: row.on_home,
    draft: row.draft ? cleanProjectDraft(row.draft) : found.live,
  };
}

export async function saveProjectDraft(
  db: Db,
  input: { id?: string; revision: number; draft: unknown; actor: Actor },
): Promise<SavedDraft> {
  const draft = cleanProjectDraft(input.draft);
  if (!input.id) {
    const first = await db
      .selectFrom("projects")
      .select((eb) => eb.fn.min("sort_order").as("min"))
      .executeTakeFirst();
    const row = await db
      .insertInto("projects")
      .values({
        slug: temporarySlug(),
        title: draft.title.trim() || "Belum ada judul",
        // Kolom ini wajib terisi di database. Isi aslinya ada di draft.
        summary: draft.summary.trim() || "-",
        category: draft.category,
        sort_order: Number(first?.min ?? 1) - 1,
        draft: JSON.stringify(draft),
        created_by: input.actor.userId,
        updated_by: input.actor.userId,
      })
      .returning(["id", "revision", "slug"])
      .executeTakeFirstOrThrow();
    await audit(db, {
      userId: input.actor.userId,
      action: "project.created",
      target: draft.title || row.slug,
      ip: input.actor.ip ?? null,
    });
    return { id: row.id, revision: row.revision, changed: true };
  }
  const found = await projectRow(db, input.id);
  return updateDraft(db, "projects", {
    id: input.id,
    revision: input.revision,
    draft,
    live: found?.row.status === "published" ? found.live : null,
  });
}

/** Terbitkan isi draft. Alamat yang kosong dibuat dari judul. */
export async function publishProject(
  db: Db,
  input: { id: string; revision: number; actor: Actor },
): Promise<string> {
  return db.transaction().execute(async (trx) => {
    await lockRevision(trx, "projects", input);
    const found = await projectRow(trx, input.id);
    if (!found) throw new ContentInputError("Proyek tidak ditemukan.");
    const draft = found.row.draft
      ? cleanProjectDraft(found.row.draft)
      : found.live;
    const missing = missingInProject(draft);
    if (missing.length > 0)
      throw new ContentInputError(`Belum lengkap: ${missing.join(", ")}.`);
    const slug =
      draft.slug && !draft.slug.startsWith("draf-")
        ? draft.slug
        : await freeSlug(trx, "projects", slugify(draft.title), input.id);
    await saveProject(trx, {
      id: input.id,
      userId: input.actor.userId,
      ip: input.actor.ip,
      data: {
        ...draft,
        slug,
        features: draft.features.join("\n"),
        coverMediaId: draft.coverMediaId ?? "",
        featured: found.row.featured,
        sortOrder: String(found.row.sort_order),
        status: "published",
      },
    });
    await trx
      .updateTable("projects")
      .set({ draft: null, revision: input.revision + 1 })
      .where("id", "=", input.id)
      .execute();
    return slug;
  });
}

export type AdminProjectItem = AdminListItem & {
  category: ProjectCategory;
  onHome: boolean;
};

export async function listProjectsAdmin(
  db: Db,
  options: ListOptions,
): Promise<AdminList<AdminProjectItem>> {
  const title = sql<string>`coalesce(p.draft->>'title', p.title)`;
  let base = db.selectFrom("projects as p").where("p.trash", "is", null);
  if (options.status === "terbit")
    base = base.where("p.status", "=", "published");
  if (options.status === "draf")
    base = base.where((eb) =>
      eb.or([eb("p.status", "=", "draft"), eb("p.draft", "is not", null)]),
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
        sql<boolean>`m.id = CASE WHEN p.draft IS NULL THEN p.cover_media_id
          ELSE (p.draft->>'coverMediaId')::uuid END`,
      ),
    )
    .select([
      "p.id",
      "p.slug",
      "p.title",
      "p.summary",
      "p.category",
      "p.cover_media_id",
      "p.status",
      "p.draft",
      "p.on_home",
      "p.updated_at",
      "p.published_at",
      "m.file_name",
    ])
    .orderBy("p.sort_order")
    .orderBy("p.published_at", "desc")
    .orderBy("p.id", "desc")
    .limit(options.perPage)
    .offset(offset)
    .execute();
  return {
    ...info,
    items: rows.map((row) => {
      const live = row.status === "published";
      const draft = cleanProjectDraft(
        row.draft ?? { ...row, coverMediaId: row.cover_media_id },
      );
      return {
        id: row.id,
        title: draft.title,
        slug: row.slug,
        live,
        changed: live && row.draft !== null,
        missing: missingInProject(draft),
        cover: row.file_name ? `/media/${row.file_name}` : null,
        updatedAt: row.updated_at,
        publishedAt: live ? row.published_at : null,
        category: draft.category,
        onHome: row.on_home,
      };
    }),
  };
}

/** Simpan urutan tampil. Proyek yang tidak disebut tetap di belakang. */
export async function reorderProjects(
  db: Db,
  input: { ids: string[]; actor: Actor },
): Promise<void> {
  const ids = [...new Set(input.ids.filter(isUuid))];
  if (ids.length === 0) return;
  await db.transaction().execute(async (trx) => {
    const rows = await trx
      .selectFrom("projects")
      .select("id")
      .orderBy("sort_order")
      .orderBy("published_at", "desc")
      .orderBy("id", "desc")
      .execute();
    const known = new Set(rows.map((row) => row.id));
    const order = [
      ...ids.filter((id) => known.has(id)),
      ...rows.map((row) => row.id).filter((id) => !ids.includes(id)),
    ];
    for (const [index, id] of order.entries()) {
      await trx
        .updateTable("projects")
        .set({ sort_order: index + 1 })
        .where("id", "=", id)
        .where("sort_order", "!=", index + 1)
        .execute();
    }
    await audit(trx, {
      userId: input.actor.userId,
      action: "project.reordered",
      ip: input.actor.ip ?? null,
    });
  });
}

/** Pilih satu proyek yang tampil di beranda. */
export async function setHomeProject(
  db: Db,
  input: { id: string; actor: Actor },
): Promise<void> {
  await db.transaction().execute(async (trx) => {
    const project = isUuid(input.id)
      ? await trx
          .selectFrom("projects")
          .select("slug")
          .where("id", "=", input.id)
          .where("status", "=", "published")
          .executeTakeFirst()
      : undefined;
    if (!project)
      throw new ContentInputError("Hanya proyek yang sudah terbit.");
    await trx
      .updateTable("projects")
      .set({ on_home: false })
      .where("on_home", "=", true)
      .execute();
    await trx
      .updateTable("projects")
      .set({ on_home: true })
      .where("id", "=", input.id)
      .execute();
    await audit(trx, {
      userId: input.actor.userId,
      action: "project.on_home",
      target: project.slug,
      ip: input.actor.ip ?? null,
    });
  });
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
      "p.on_home",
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
    onHome: row.on_home,
    cover: imageFromRow(row),
    gallery: images
      .filter((image) => image.project_id === row.id)
      .map((image) => imageFromRow(image))
      .filter((image): image is PublicImage => image !== null),
  }));
}
