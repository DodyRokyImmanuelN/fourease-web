"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { deleteArticle, saveArticle } from "@/content/articles";
import { ContentInputError } from "@/content/common";
import { parseDoc } from "@/content/doc";
import { TAGS } from "@/server/public-content";
import { requestInfo, requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export type ArticleFormState = { error?: string };

function text(formData: FormData, name: string, max = 2000): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
}

export async function saveArticleAction(
  _prev: ArticleFormState,
  formData: FormData,
): Promise<ArticleFormState> {
  const session = await requireSession();
  let id: string;
  try {
    id = await saveArticle(getDb(), {
      id: text(formData, "id") || undefined,
      userId: session.user.id,
      ip: (await requestInfo()).ip,
      data: {
        title: text(formData, "title"),
        slug: text(formData, "slug"),
        excerpt: text(formData, "excerpt"),
        content: parseDoc(text(formData, "content", 2_000_000)),
        coverMediaId: text(formData, "coverMediaId"),
        status: text(formData, "status"),
      },
    });
  } catch (error) {
    if (error instanceof ContentInputError) return { error: error.message };
    if (error instanceof Error && error.message.includes("terlalu panjang"))
      return { error: error.message };
    throw error;
  }
  updateTag(TAGS.articles);
  redirect(`/admin/artikel/${id}?tersimpan=1`);
}

export async function deleteArticleAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  await deleteArticle(getDb(), {
    id: text(formData, "id"),
    userId: session.user.id,
    ip: (await requestInfo()).ip,
  });
  updateTag(TAGS.articles);
  redirect("/admin/artikel");
}
