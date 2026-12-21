import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, StatusBadge } from "@/components/admin/page-title";
import { listArticlesAdmin } from "@/content/articles";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { formatDate } from "@/server/public-content";

export const metadata: Metadata = { title: "Artikel" };

export default async function ArticlesAdminPage() {
  await requireSession();
  const articles = await listArticlesAdmin(getDb());
  return (
    <div className="space-y-8">
      <PageTitle
        title="Artikel"
        description="Artikel berstatus Terbit tampil di fourease.my.id/artikel dan 3 terbaru tampil di beranda."
        action={
          <Link
            href="/admin/artikel/baru"
            className="bg-brand hover:bg-brand-dark rounded-lg px-5 py-3 font-semibold text-white"
          >
            + Tulis artikel
          </Link>
        }
      />
      {articles.length === 0 ? (
        <p className="text-muted">Belum ada artikel.</p>
      ) : (
        <div className="border-line overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full text-left text-[14px]">
            <thead className="text-muted border-line border-b">
              <tr>
                <th className="px-4 py-3 font-semibold">Judul</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Penulis</th>
                <th className="px-4 py-3 font-semibold">Terbit</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr
                  key={article.id}
                  className="border-line border-b last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/artikel/${article.id}`}
                      className="hover:text-brand font-semibold"
                    >
                      {article.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={article.status} />
                  </td>
                  <td className="px-4 py-3">{article.author_name ?? "–"}</td>
                  <td className="px-4 py-3">
                    {article.published_at && article.status === "published"
                      ? formatDate(article.published_at)
                      : "–"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {article.status === "published" ? (
                      <a
                        href={`/artikel/${article.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand font-medium hover:underline"
                      >
                        Lihat ↗
                      </a>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
