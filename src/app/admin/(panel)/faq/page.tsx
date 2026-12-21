import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/page-title";
import { listFaqs } from "@/content/faqs";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { FaqItem, NewFaqForm } from "./faq-forms";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqAdminPage() {
  await requireSession();
  const faqs = await listFaqs(getDb());
  return (
    <div className="max-w-[820px] space-y-8">
      <PageTitle
        title="FAQ"
        description="Pertanyaan yang tampil di bagian FAQ beranda, sesuai urutan di sini."
      />
      <ol className="space-y-4">
        {faqs.map((faq, index) => (
          <FaqItem
            key={faq.id}
            faq={faq}
            first={index === 0}
            last={index === faqs.length - 1}
          />
        ))}
      </ol>
      <NewFaqForm />
    </div>
  );
}
