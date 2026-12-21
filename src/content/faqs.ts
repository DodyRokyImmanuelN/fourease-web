import { audit } from "@/auth/service";
import type { Db } from "@/db/create-db";
import { ContentInputError, cleanText, isUuid } from "./common";

export type Faq = {
  id: string;
  question: string;
  answer: string;
  published: boolean;
  position: number;
};

export async function listFaqs(db: Db): Promise<Faq[]> {
  return db
    .selectFrom("faqs")
    .select(["id", "question", "answer", "published", "position"])
    .orderBy("position")
    .orderBy("created_at")
    .execute();
}

export async function listPublishedFaqs(
  db: Db,
): Promise<{ question: string; answer: string }[]> {
  return db
    .selectFrom("faqs")
    .select(["question", "answer"])
    .where("published", "=", true)
    .orderBy("position")
    .orderBy("created_at")
    .execute();
}

export async function saveFaq(
  db: Db,
  input: {
    id?: string;
    question: string;
    answer: string;
    published: boolean;
    userId: string;
    ip?: string | null;
  },
): Promise<string> {
  const question = cleanText(input.question, "Pertanyaan", {
    min: 1,
    max: 300,
  });
  const answer = cleanText(input.answer, "Jawaban", {
    min: 1,
    max: 2000,
    multiline: true,
  });
  let id: string;
  if (input.id) {
    if (!isUuid(input.id)) throw new ContentInputError("FAQ tidak ditemukan.");
    const row = await db
      .updateTable("faqs")
      .set({ question, answer, published: input.published })
      .where("id", "=", input.id)
      .returning("id")
      .executeTakeFirst();
    if (!row) throw new ContentInputError("FAQ tidak ditemukan.");
    id = row.id;
  } else {
    const last = await db
      .selectFrom("faqs")
      .select((eb) => eb.fn.max("position").as("max"))
      .executeTakeFirst();
    const row = await db
      .insertInto("faqs")
      .values({
        question,
        answer,
        published: input.published,
        position: Number(last?.max ?? 0) + 1,
      })
      .returning("id")
      .executeTakeFirstOrThrow();
    id = row.id;
  }
  await audit(db, {
    userId: input.userId,
    action: input.id ? "faq.updated" : "faq.created",
    target: question.slice(0, 120),
    ip: input.ip ?? null,
  });
  return id;
}

export async function deleteFaq(
  db: Db,
  input: { id: string; userId: string; ip?: string | null },
): Promise<boolean> {
  if (!isUuid(input.id)) return false;
  const row = await db
    .deleteFrom("faqs")
    .where("id", "=", input.id)
    .returning("question")
    .executeTakeFirst();
  if (!row) return false;
  await audit(db, {
    userId: input.userId,
    action: "faq.deleted",
    target: row.question.slice(0, 120),
    ip: input.ip ?? null,
  });
  return true;
}

/** Tukar urutan dengan FAQ di atas (-1) atau di bawahnya (+1). */
export async function moveFaq(
  db: Db,
  input: { id: string; direction: -1 | 1; userId: string },
): Promise<void> {
  await db.transaction().execute(async (trx) => {
    const all = await listFaqs(trx);
    const index = all.findIndex((faq) => faq.id === input.id);
    const target = index + input.direction;
    if (index === -1 || target < 0 || target >= all.length) return;
    const order = [...all];
    [order[index], order[target]] = [order[target]!, order[index]!];
    for (const [position, faq] of order.entries()) {
      await trx
        .updateTable("faqs")
        .set({ position: position + 1 })
        .where("id", "=", faq.id)
        .execute();
    }
  });
}
