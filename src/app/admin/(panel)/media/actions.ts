"use server";

import { revalidatePath } from "next/cache";
import { MediaInputError } from "@/media/process";
import { deleteMedia, mediaDir, updateMediaAlt } from "@/media/service";
import { requestInfo, requireSession } from "@/server/auth/session";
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

export async function deleteMediaAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  await deleteMedia(getDb(), mediaDir(), {
    id: text(formData, "id"),
    userId: session.user.id,
    ip: (await requestInfo()).ip,
  });
  revalidatePath("/admin/media");
}
