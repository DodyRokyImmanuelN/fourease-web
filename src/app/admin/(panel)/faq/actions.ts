"use server";

import { updateTag } from "next/cache";
import { revalidatePath } from "next/cache";
import { ContentInputError } from "@/content/common";
import { deleteFaq, moveFaq, saveFaq } from "@/content/faqs";
import { TAGS } from "@/server/public-content";
import { requestInfo, requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export type FaqFormState = { error?: string; success?: string };

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, 3000) : "";
}

export async function saveFaqAction(
  _prev: FaqFormState,
  formData: FormData,
): Promise<FaqFormState> {
  const session = await requireSession();
  const id = text(formData, "id") || undefined;
  try {
    await saveFaq(getDb(), {
      id,
      question: text(formData, "question"),
      answer: text(formData, "answer"),
      published: formData.get("published") === "on",
      userId: session.user.id,
      ip: (await requestInfo()).ip,
    });
  } catch (error) {
    if (error instanceof ContentInputError) return { error: error.message };
    throw error;
  }
  updateTag(TAGS.faqs);
  revalidatePath("/admin/faq");
  return { success: id ? "Tersimpan" : "FAQ ditambahkan" };
}

export async function deleteFaqAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  await deleteFaq(getDb(), {
    id: text(formData, "id"),
    userId: session.user.id,
    ip: (await requestInfo()).ip,
  });
  updateTag(TAGS.faqs);
  revalidatePath("/admin/faq");
}

export async function moveFaqAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  await moveFaq(getDb(), {
    id: text(formData, "id"),
    direction: text(formData, "direction") === "up" ? -1 : 1,
    userId: session.user.id,
  });
  updateTag(TAGS.faqs);
  revalidatePath("/admin/faq");
}
