"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ContentInputError } from "@/content/common";
import { parseDoc } from "@/content/doc";
import { getVersion, isLegalSlug, saveVersion } from "@/content/pages";
import { TAGS } from "@/server/public-content";
import { requestInfo, requireAdminRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export type PageFormState = { error?: string };

function text(formData: FormData, name: string, max = 2000): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
}

export async function savePageAction(
  _prev: PageFormState,
  formData: FormData,
): Promise<PageFormState> {
  const session = await requireAdminRole();
  const slug = text(formData, "slug");
  if (!isLegalSlug(slug)) return { error: "Halaman tidak dikenal." };
  try {
    await saveVersion(getDb(), {
      slug,
      content: parseDoc(text(formData, "content", 2_000_000)),
      note: text(formData, "note"),
      userId: session.user.id,
      ip: (await requestInfo()).ip,
    });
  } catch (error) {
    if (error instanceof ContentInputError) return { error: error.message };
    throw error;
  }
  updateTag(TAGS.page(slug));
  redirect(`/admin/halaman/${slug}?tersimpan=1`);
}

/** Pulihkan versi lama dengan menyimpannya sebagai versi baru (riwayat tetap utuh). */
export async function restoreVersionAction(formData: FormData): Promise<void> {
  const session = await requireAdminRole();
  const slug = text(formData, "slug");
  if (!isLegalSlug(slug)) redirect("/admin/halaman");
  const db = getDb();
  const version = await getVersion(db, slug, text(formData, "id"));
  if (!version) redirect(`/admin/halaman/${slug}`);
  const date = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(version.createdAt);
  await saveVersion(db, {
    slug,
    content: version.content,
    note: `Memulihkan versi ${date}`,
    userId: session.user.id,
    ip: (await requestInfo()).ip,
  });
  updateTag(TAGS.page(slug));
  redirect(`/admin/halaman/${slug}?tersimpan=1`);
}
