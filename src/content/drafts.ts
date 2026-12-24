import { randomBytes } from "node:crypto";
import { sql } from "kysely";
import { audit } from "@/auth/service";
import type { Db } from "@/db/create-db";
import { ContentInputError, isUuid, withUniqueSlug } from "./common";

/**
 * Bagian yang sama antara artikel dan portofolio. Suntingan disimpan otomatis ke
 * kolom draft; kolom lain berisi versi yang tayang dan hanya berubah saat
 * diterbitkan. Revisi mencegah dua orang saling menimpa.
 */
export type DraftTable = "articles" | "projects";

export type Actor = { userId: string; ip?: string | null };

export type SavedDraft = {
  id: string;
  revision: number;
  /** Apakah isinya berbeda dari versi yang tayang. */
  changed: boolean;
};

export class DraftConflictError extends ContentInputError {
  override name = "DraftConflictError";
}

const AUDIT: Record<DraftTable, string> = {
  articles: "article",
  projects: "project",
};
const KEEP_TRASH_DAYS = 30;

/** Kedua tabel punya kolom draft yang sama; Kysely cukup tahu salah satunya. */
const as = (table: DraftTable) => table as "articles";

export const temporarySlug = () => `draf-${randomBytes(8).toString("hex")}`;

export async function updateDraft(
  db: Db,
  table: DraftTable,
  input: { id: string; revision: number; draft: object; live: object | null },
): Promise<SavedDraft> {
  if (!isUuid(input.id))
    throw new ContentInputError("Tulisan tidak ditemukan.");
  const text = JSON.stringify(input.draft);
  const changed = input.live === null || text !== JSON.stringify(input.live);
  const row = await db
    .updateTable(as(table))
    .set({ draft: changed ? text : null, revision: input.revision + 1 })
    .where("id", "=", input.id)
    .where("revision", "=", input.revision)
    .where("trash", "is", null)
    .returning(["id", "revision"])
    .executeTakeFirst();
  if (!row)
    throw new DraftConflictError(
      "Isinya sudah diubah atau dihapus di tempat lain. Salin tulisanmu, lalu muat ulang halaman ini.",
    );
  return { ...row, changed };
}

/** Kunci baris supaya terbit dan simpan otomatis tidak saling mendahului. */
export async function lockRevision(
  db: Db,
  table: DraftTable,
  input: { id: string; revision: number },
): Promise<void> {
  const row = isUuid(input.id)
    ? await db
        .selectFrom(as(table))
        .select("revision")
        .where("id", "=", input.id)
        .where("trash", "is", null)
        .forUpdate()
        .executeTakeFirst()
    : undefined;
  if (row?.revision !== input.revision)
    throw new DraftConflictError(
      "Isinya sudah diubah di tempat lain. Muat ulang halaman ini dulu.",
    );
}

/** Buang suntingan dan kembali ke versi yang tayang. */
export async function discardDraft(
  db: Db,
  table: DraftTable,
  id: string,
): Promise<void> {
  if (!isUuid(id)) return;
  await db
    .updateTable(as(table))
    .set({ draft: null, revision: sql<number>`revision + 1` })
    .where("id", "=", id)
    .where("status", "=", "published")
    .execute();
}

export async function unpublish(
  db: Db,
  table: DraftTable,
  input: { id: string; actor: Actor },
): Promise<void> {
  if (!isUuid(input.id)) return;
  await db.transaction().execute(async (trx) => {
    if (table === "projects")
      await trx
        .updateTable("projects")
        .set({ on_home: false })
        .where("id", "=", input.id)
        .execute();
    const row = await trx
      .updateTable(as(table))
      .set({ status: "draft", revision: sql<number>`revision + 1` })
      .where("id", "=", input.id)
      .where("status", "=", "published")
      .returning("slug")
      .executeTakeFirst();
    if (!row) return;
    await audit(trx, {
      userId: input.actor.userId,
      action: `${AUDIT[table]}.unpublished`,
      target: row.slug,
      ip: input.actor.ip ?? null,
    });
  });
}

type Trash = { slug: string; status: "draft" | "published"; onHome: boolean };

/**
 * Pindahkan ke tempat sampah. Alamatnya dilepas supaya bisa dipakai lagi, dan
 * isinya dihapus permanen setelah 30 hari.
 */
export async function moveToTrash(
  db: Db,
  table: DraftTable,
  input: { id: string; actor: Actor },
): Promise<boolean> {
  if (!isUuid(input.id)) return false;
  return db.transaction().execute(async (trx) => {
    await trx
      .deleteFrom(as(table))
      .where(
        "trashed_at",
        "<",
        sql<Date>`now() - ${sql.lit(KEEP_TRASH_DAYS)} * interval '1 day'`,
      )
      .execute();
    const row = await trx
      .selectFrom(as(table))
      .select(["slug", "status"])
      .where("id", "=", input.id)
      .where("trash", "is", null)
      .forUpdate()
      .executeTakeFirst();
    if (!row) return false;
    let onHome = false;
    if (table === "projects") {
      const project = await trx
        .selectFrom("projects")
        .select("on_home")
        .where("id", "=", input.id)
        .executeTakeFirst();
      onHome = project?.on_home ?? false;
      await trx
        .updateTable("projects")
        .set({ on_home: false })
        .where("id", "=", input.id)
        .execute();
    }
    const trash: Trash = { slug: row.slug, status: row.status, onHome };
    await trx
      .updateTable(as(table))
      .set({
        slug: temporarySlug(),
        status: "draft",
        trash: JSON.stringify(trash),
        trashed_at: new Date(),
        revision: sql<number>`revision + 1`,
      })
      .where("id", "=", input.id)
      .execute();
    await audit(trx, {
      userId: input.actor.userId,
      action: `${AUDIT[table]}.deleted`,
      target: row.slug,
      ip: input.actor.ip ?? null,
    });
    return true;
  });
}

export async function restoreFromTrash(
  db: Db,
  table: DraftTable,
  input: { id: string; actor: Actor },
): Promise<boolean> {
  if (!isUuid(input.id)) return false;
  return withUniqueSlug(() =>
    db.transaction().execute(async (trx) => {
      const row = await trx
        .selectFrom(as(table))
        .select("trash")
        .where("id", "=", input.id)
        .where("trash", "is not", null)
        .forUpdate()
        .executeTakeFirst();
      if (!row) return false;
      const trash = row.trash as Trash;
      await trx
        .updateTable(as(table))
        .set({
          slug: trash.slug,
          status: trash.status,
          trash: null,
          trashed_at: null,
          revision: sql<number>`revision + 1`,
        })
        .where("id", "=", input.id)
        .execute();
      if (table === "projects" && trash.onHome) {
        const other = await trx
          .selectFrom("projects")
          .select("id")
          .where("on_home", "=", true)
          .executeTakeFirst();
        if (!other)
          await trx
            .updateTable("projects")
            .set({ on_home: true })
            .where("id", "=", input.id)
            .execute();
      }
      await audit(trx, {
        userId: input.actor.userId,
        action: `${AUDIT[table]}.restored`,
        target: trash.slug,
        ip: input.actor.ip ?? null,
      });
      return true;
    }),
  );
}

/** Alamat dari judul. Kalau sudah dipakai, ditambah angka: toko-ramai-2. */
export async function freeSlug(
  db: Db,
  table: DraftTable,
  base: string,
  id: string,
): Promise<string> {
  const root = base || "tanpa-judul";
  for (let n = 1; n < 100; n++) {
    const suffix = n === 1 ? "" : `-${n}`;
    const slug = root.slice(0, 80 - suffix.length).replace(/-+$/, "") + suffix;
    const taken = await db
      .selectFrom(as(table))
      .select("id")
      .where("slug", "=", slug)
      .where("id", "!=", id)
      .executeTakeFirst();
    if (!taken) return slug;
  }
  return temporarySlug();
}

/** Yang ditampilkan di daftar admin. */
export type AdminListItem = {
  id: string;
  title: string;
  slug: string;
  live: boolean;
  /** Sudah tayang, tapi ada suntingan yang belum diterbitkan. */
  changed: boolean;
  /** Bagian yang masih harus diisi sebelum bisa terbit. */
  missing: string[];
  cover: string | null;
  updatedAt: Date;
  publishedAt: Date | null;
};

export type ListOptions = {
  status?: "terbit" | "draf";
  query?: string;
  page: number;
  perPage: number;
};

export type AdminList<T = AdminListItem> = {
  items: T[];
  total: number;
  page: number;
  pages: number;
};

export function paging(total: number, options: ListOptions) {
  const pages = Math.max(1, Math.ceil(total / options.perPage));
  const page = Math.min(pages, Math.max(1, Math.trunc(options.page) || 1));
  return { total, pages, page, offset: (page - 1) * options.perPage };
}

export const likePattern = (query: string) =>
  `%${query
    .trim()
    .slice(0, 100)
    .replace(/[\\%_]/g, "\\$&")}%`;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Pembaca isian dari browser: bentuk apa pun aman, yang tidak dikenal dibuang. */
export function reader(raw: unknown) {
  const data = isObject(raw) ? raw : {};
  return {
    raw: data,
    text(key: string, max: number, multiline = false): string {
      const value = data[key];
      if (typeof value !== "string") return "";
      const clean = multiline
        ? value.replace(/\r\n/g, "\n")
        : value.replace(/\s+/g, " ");
      return clean.slice(0, max);
    },
    id(key: string): string | null {
      const value = data[key];
      return typeof value === "string" && isUuid(value) ? value : null;
    },
    list(key: string): unknown[] {
      const value = data[key];
      return Array.isArray(value) ? value : [];
    },
  };
}
