import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/editor/article-editor";
import { getArticleEditor } from "@/content/articles";
import { getMediaThumbs } from "@/media/service";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Edit artikel" };

export default async function EditArticlePage({
  params,
}: PageProps<"/admin/artikel/[id]">) {
  await requireSession();
  const { id } = await params;
  const db = getDb();
  const article = await getArticleEditor(db, id);
  if (!article) notFound();
  const [cover = null] = await getMediaThumbs(db, [article.draft.coverMediaId]);
  return (
    <ArticleEditor
      key={`${id}-${article.revision}`}
      article={article}
      cover={cover}
    />
  );
}
