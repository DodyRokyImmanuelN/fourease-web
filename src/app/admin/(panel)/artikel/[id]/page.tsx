import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageTitle, StatusBadge } from "@/components/admin/page-title";
import { Alert } from "@/components/admin/ui";
import { getArticleAdmin } from "@/content/articles";
import { getMedia } from "@/media/service";
import { wideClass } from "@/components/admin/split-view-layout";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { deleteArticleAction } from "../actions";
import { ArticleForm } from "../article-form";

export const metadata: Metadata = { title: "Edit artikel" };

export default async function EditArticlePage({
  params,
  searchParams,
}: PageProps<"/admin/artikel/[id]">) {
  await requireSession();
  const { id } = await params;
  const { tersimpan } = await searchParams;
  const db = getDb();
  const article = await getArticleAdmin(db, id);
  if (!article) notFound();
  const media = article.coverMediaId
    ? await getMedia(db, article.coverMediaId)
    : null;
  const cover = media ? { id: media.id, url: media.url, alt: media.alt } : null;

  return (
    <div className={`space-y-8 ${wideClass}`}>
      <PageTitle
        title="Edit artikel"
        back={{ href: "/admin/artikel", label: "Artikel" }}
        description={
          <span className="flex items-center gap-2">
            <StatusBadge status={article.status} />
            {article.status === "published" ? (
              <a
                href={`/artikel/${article.slug}`}
                target="_blank"
                rel="noreferrer"
                className="text-brand font-medium hover:underline"
              >
                Lihat di website ↗
              </a>
            ) : null}
          </span>
        }
      />
      {tersimpan ? <Alert tone="success">Tersimpan.</Alert> : null}
      <ArticleForm article={article} cover={cover} />
      <form action={deleteArticleAction} className="border-line border-t pt-8">
        <input type="hidden" name="id" value={article.id} />
        <ConfirmButton
          message={`Hapus artikel "${article.title}"? Tidak bisa dibatalkan.`}
        >
          Hapus artikel
        </ConfirmButton>
      </form>
    </div>
  );
}
