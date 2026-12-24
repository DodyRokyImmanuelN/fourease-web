import type { Metadata } from "next";
import { FaqEditor } from "@/components/admin/faq-editor";
import { listFaqs } from "@/content/faqs";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqAdminPage() {
  await requireSession();
  const faqs = await listFaqs(getDb());
  return <FaqEditor initial={faqs} />;
}
