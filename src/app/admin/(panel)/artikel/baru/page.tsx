import type { Metadata } from "next";
import { ArticleEditor } from "@/components/admin/editor/article-editor";
import { requireSession } from "@/server/auth/session";

export const metadata: Metadata = { title: "Tulis artikel" };

export default async function NewArticlePage() {
  await requireSession();
  // Kunci baru setiap dibuka, supaya tulisan sebelumnya tidak terbawa.
  return (
    <ArticleEditor key={crypto.randomUUID()} article={null} cover={null} />
  );
}
