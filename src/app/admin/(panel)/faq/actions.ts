"use server";

import { updateTag } from "next/cache";
import { ContentInputError } from "@/content/common";
import { deleteFaq, reorderFaqs, saveFaq } from "@/content/faqs";
import { currentSession, requestInfo } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { TAGS } from "@/server/public-content";

export type FaqResult = { ok: true; id: string } | { ok: false; error: string };

async function run(
  task: (actor: { userId: string; ip: string | null }) => Promise<string>,
): Promise<FaqResult> {
  const session = await currentSession();
  if (!session || session.user.mustChangePassword)
    return { ok: false, error: "Sesi habis. Login lagi di tab baru." };
  try {
    const { ip } = await requestInfo();
    const id = await task({ userId: session.user.id, ip });
    updateTag(TAGS.faqs);
    return { ok: true, id };
  } catch (error) {
    if (error instanceof ContentInputError)
      return { ok: false, error: error.message };
    throw error;
  }
}

export async function saveFaqAction(input: {
  id?: string;
  question: string;
  answer: string;
  published: boolean;
}): Promise<FaqResult> {
  return run((actor) =>
    saveFaq(getDb(), {
      id: typeof input.id === "string" ? input.id : undefined,
      question: String(input.question),
      answer: String(input.answer),
      published: input.published === true,
      ...actor,
    }),
  );
}

export async function deleteFaqAction(id: string): Promise<FaqResult> {
  return run(async (actor) => {
    await deleteFaq(getDb(), { id: String(id), ...actor });
    return id;
  });
}

export async function reorderFaqsAction(ids: string[]): Promise<FaqResult> {
  return run(async () => {
    await reorderFaqs(getDb(), Array.isArray(ids) ? ids.map(String) : []);
    return "";
  });
}
