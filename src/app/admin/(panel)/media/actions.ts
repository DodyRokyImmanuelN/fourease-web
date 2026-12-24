"use server";

import { revalidatePath } from "next/cache";
import { MediaInputError } from "@/media/process";
import {
  deleteMedia,
  listMedia,
  mediaDir,
  updateMediaAlt,
} from "@/media/service";
import { isUuid } from "@/content/common";
import {
  currentSession,
  requestInfo,
  requireSession,
} from "@/server/auth/session";
import { getDb } from "@/server/db";

export type MediaActionState = { error?: string; success?: string };

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, 1000) : "";
}

export async function updateAltAction(
  _prev: MediaActionState,
  formData: FormData,
): Promise<MediaActionState> {
  const session = await requireSession();
  try {
    const ok = await updateMediaAlt(getDb(), {
      id: text(formData, "id"),
      alt: text(formData, "alt"),
      userId: session.user.id,
      ip: (await requestInfo()).ip,
    });
    if (!ok) return { error: "Gambar tidak ditemukan." };
  } catch (error) {
    if (error instanceof MediaInputError) return { error: error.message };
    throw error;
  }
  revalidatePath("/admin/media");
  return { success: "Tersimpan" };
}

/** Keterangan foto dari halaman tulis, tanpa formulir. */
export async function setAltAction(
  id: string,
  alt: string,
): Promise<MediaActionState> {
  const session = await currentSession();
  if (!session || session.user.mustChangePassword)
    return { error: "Sesi habis. Login lagi di tab baru." };
  if (!isUuid(id)) return { error: "Gambar tidak ditemukan." };
  try {
    await updateMediaAlt(getDb(), {
      id,
      alt: String(alt),
      userId: session.user.id,
      ip: (await requestInfo()).ip,
    });
  } catch (error) {
    if (error instanceof MediaInputError) return { error: error.message };
    throw error;
  }
  return { success: "Tersimpan" };
}

export async function deleteMediaAction(
  _prev: MediaActionState,
  formData: FormData,
): Promise<MediaActionState> {
  const session = await requireSession();
  const result = await deleteMedia(getDb(), mediaDir(), {
    id: text(formData, "id"),
    userId: session.user.id,
    ip: (await requestInfo()).ip,
  });
  if (result.kind === "in_use") {
    return {
      error: `Masih dipakai di: ${result.usedBy.join(", ")}. Ganti gambarnya di sana dulu.`,
    };
  }
  revalidatePath("/admin/media");
  return { success: "Terhapus" };
}

export type PickerItem = {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  originalName: string;
};

/** Daftar gambar untuk pemilih gambar di form portofolio dan artikel. */
export async function pickerMediaAction(page: number): Promise<{
  items: PickerItem[];
  hasMore: boolean;
}> {
  await requireSession();
  const limit = 30;
  const safePage = Math.max(1, Math.floor(page) || 1);
  const { items, total } = await listMedia(getDb(), {
    limit,
    offset: (safePage - 1) * limit,
  });
  return {
    items: items.map((item) => ({
      id: item.id,
      url: item.url,
      alt: item.alt,
      width: item.width,
      height: item.height,
      originalName: item.originalName,
    })),
    hasMore: safePage * limit < total,
  };
}
