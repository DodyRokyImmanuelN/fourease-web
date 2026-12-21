import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/page-title";
import { requireSession } from "@/server/auth/session";
import { ArticleForm } from "../article-form";

export const metadata: Metadata = { title: "Tulis artikel" };

export default async function NewArticlePage() {
  await requireSession();
  return (
    <div className="max-w-[860px] space-y-8">
      <PageTitle
        title="Tulis artikel"
        back={{ href: "/admin/artikel", label: "Artikel" }}
      />
      <ArticleForm article={null} cover={null} />
    </div>
  );
}
