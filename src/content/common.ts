export { slugify } from "./constants";
import { sql } from "kysely";
import type { Db } from "@/db/create-db";

export class ContentInputError extends Error {
  override name = "ContentInputError";
}

export function checkSlug(slug: string): string {
  const value = slug.trim().toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) || value.length > 80) {
    throw new ContentInputError(
      "Alamat (slug) hanya boleh huruf kecil, angka, dan tanda hubung, maksimal 80 karakter.",
    );
  }
  return value;
}

export function cleanText(
  value: string,
  label: string,
  options: { min?: number; max: number; multiline?: boolean },
): string {
  const text = options.multiline
    ? value
        .replace(/\r\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : value.replace(/\s+/g, " ").trim();
  if (text.length < (options.min ?? 0)) {
    throw new ContentInputError(`${label} wajib diisi.`);
  }
  if (text.length > options.max) {
    throw new ContentInputError(`${label} maksimal ${options.max} karakter.`);
  }
  return text;
}

export function isUuid(value: string | null | undefined): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)
  );
}

export async function assertMediaExists(db: Db, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const found = await db
    .selectFrom("media")
    .select("id")
    .where("id", "in", ids)
    .execute();
  if (found.length !== new Set(ids).size) {
    throw new ContentInputError("Ada gambar yang tidak ditemukan di Media.");
  }
}

export type PublicImage = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

export function imageFromRow(row: {
  file_name: string | null;
  alt: string | null;
  width: number | null;
  height: number | null;
}): PublicImage | null {
  if (!row.file_name || !row.width || !row.height) return null;
  return {
    url: `/media/${row.file_name}`,
    alt: row.alt ?? "",
    width: row.width,
    height: row.height,
  };
}

/** Pesan jelas untuk pelanggaran slug unik dari database. */
export async function withUniqueSlug<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "23505"
    ) {
      throw new ContentInputError(
        "Alamat (slug) sudah dipakai. Ganti dengan alamat lain.",
      );
    }
    throw error;
  }
}

export const now = () => sql<Date>`now()`;
