import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { audit } from "@/auth/service";
import type { Db } from "@/db/create-db";
import { MediaInputError, processImage } from "./process";
import { mediaUsage } from "./usage";

export const FILE_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;

/** Folder penyimpanan gambar. Di server: /app/media (volume Docker). */
export function mediaDir(): string {
  return process.env.MEDIA_DIR || path.resolve(".local-media");
}

export function mediaUrl(fileName: string): string {
  return `/media/${fileName}`;
}

export function mediaPath(dir: string, fileName: string): string {
  if (!FILE_NAME_PATTERN.test(fileName))
    throw new MediaInputError("Nama file tidak valid.");
  return path.join(dir, fileName);
}

export type MediaItem = {
  id: string;
  fileName: string;
  url: string;
  originalName: string;
  alt: string;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: Date;
};

type Row = {
  id: string;
  file_name: string;
  original_name: string;
  alt: string;
  width: number;
  height: number;
  size_bytes: number;
  created_at: Date;
};

function toItem(row: Row): MediaItem {
  return {
    id: row.id,
    fileName: row.file_name,
    url: mediaUrl(row.file_name),
    originalName: row.original_name,
    alt: row.alt,
    width: row.width,
    height: row.height,
    sizeBytes: row.size_bytes,
    createdAt: row.created_at,
  };
}

const COLUMNS = [
  "id",
  "file_name",
  "original_name",
  "alt",
  "width",
  "height",
  "size_bytes",
  "created_at",
] as const;

function cleanAlt(alt: string): string {
  const value = alt.replace(/\s+/g, " ").trim();
  if (value.length > 300)
    throw new MediaInputError("Teks alternatif maksimal 300 karakter.");
  return value;
}

function cleanOriginalName(name: string): string {
  const base = path
    .basename(name)
    .replace(/[\u0000-\u001f]/g, "")
    .trim();
  return (base || "gambar").slice(0, 255);
}

export async function saveMedia(
  db: Db,
  dir: string,
  input: {
    data: Buffer;
    originalName: string;
    alt: string;
    userId: string | null;
    ip?: string | null;
  },
): Promise<MediaItem> {
  const alt = cleanAlt(input.alt);
  const image = await processImage(input.data);
  const fileName = `${randomUUID()}.webp`;
  const target = mediaPath(dir, fileName);

  // Tulis ke file sementara lalu ganti nama, supaya tidak pernah ada file setengah jadi.
  await mkdir(dir, { recursive: true });
  const temp = `${target}.tmp`;
  await writeFile(temp, image.data, { mode: 0o644 });
  await rename(temp, target);

  try {
    const row = await db
      .insertInto("media")
      .values({
        file_name: fileName,
        original_name: cleanOriginalName(input.originalName),
        alt,
        width: image.width,
        height: image.height,
        size_bytes: image.data.length,
        uploaded_by: input.userId,
      })
      .returning(COLUMNS)
      .executeTakeFirstOrThrow();
    await audit(db, {
      userId: input.userId,
      action: "media.uploaded",
      target: fileName,
      ip: input.ip ?? null,
    });
    return toItem(row);
  } catch (error) {
    await rm(target, { force: true });
    throw error;
  }
}

export async function listMedia(
  db: Db,
  options: { limit: number; offset: number },
): Promise<{ items: MediaItem[]; total: number }> {
  const rows = await db
    .selectFrom("media")
    .select(COLUMNS)
    .orderBy("created_at", "desc")
    .orderBy("id", "desc")
    .limit(options.limit)
    .offset(options.offset)
    .execute();
  const count = await db
    .selectFrom("media")
    .select((eb) => eb.fn.countAll<string>().as("n"))
    .executeTakeFirstOrThrow();
  return { items: rows.map(toItem), total: Number(count.n) };
}

export async function getMedia(db: Db, id: string): Promise<MediaItem | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const row = await db
    .selectFrom("media")
    .select(COLUMNS)
    .where("id", "=", id)
    .executeTakeFirst();
  return row ? toItem(row) : null;
}

/** Data secukupnya untuk menampilkan foto, urut sesuai daftar id. */
export async function getMediaThumbs(
  db: Db,
  ids: (string | null)[],
): Promise<{ id: string; url: string; alt: string }[]> {
  const wanted = ids.filter((id) => id !== null);
  if (wanted.length === 0) return [];
  const rows = await db
    .selectFrom("media")
    .select(["id", "file_name", "alt"])
    .where("id", "in", wanted)
    .execute();
  return wanted.flatMap((id) => {
    const row = rows.find((r) => r.id === id);
    return row
      ? [{ id: row.id, url: mediaUrl(row.file_name), alt: row.alt }]
      : [];
  });
}

export async function updateMediaAlt(
  db: Db,
  input: { id: string; alt: string; userId: string; ip?: string | null },
): Promise<boolean> {
  const alt = cleanAlt(input.alt);
  const result = await db
    .updateTable("media")
    .set({ alt })
    .where("id", "=", input.id)
    .returning("file_name")
    .executeTakeFirst();
  if (!result) return false;
  await audit(db, {
    userId: input.userId,
    action: "media.alt_updated",
    target: result.file_name,
    ip: input.ip ?? null,
  });
  return true;
}

export type DeleteMediaResult =
  | { kind: "deleted" }
  | { kind: "not_found" }
  | { kind: "in_use"; usedBy: string[] };

export async function deleteMedia(
  db: Db,
  dir: string,
  input: { id: string; userId: string; ip?: string | null },
): Promise<DeleteMediaResult> {
  if (!/^[0-9a-f-]{36}$/.test(input.id)) return { kind: "not_found" };
  const usedBy = await mediaUsage(db, input.id);
  if (usedBy.length > 0) return { kind: "in_use", usedBy };
  let deleted: { file_name: string } | undefined;
  try {
    deleted = await db
      .deleteFrom("media")
      .where("id", "=", input.id)
      .returning("file_name")
      .executeTakeFirst();
  } catch (error) {
    // Dipakai sejak pengecekan di atas (FK RESTRICT menolak penghapusan).
    if (
      typeof error === "object" &&
      error !== null &&
      (error as { code?: string }).code === "23503"
    ) {
      return { kind: "in_use", usedBy: await mediaUsage(db, input.id) };
    }
    throw error;
  }
  if (!deleted) return { kind: "not_found" };
  // Baris dihapus dulu, baru filenya. Kalau penghapusan file gagal, yang tersisa
  // hanya file yatim di disk (tidak tampil di mana pun), bukan data yang rusak.
  await rm(mediaPath(dir, deleted.file_name), { force: true });
  await audit(db, {
    userId: input.userId,
    action: "media.deleted",
    target: deleted.file_name,
    ip: input.ip ?? null,
  });
  return { kind: "deleted" };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
