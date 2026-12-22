import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArticleCard } from "@/components/public/article-card";
import { Breadcrumb } from "@/components/public/breadcrumb";
import { getArticles } from "@/server/public-content";
import { ArticleGridSkeleton } from "@/components/skeletons";

export const metadata: Metadata = {
  title: "Artikel",
  description:
    "Artikel Fourease seputar website, aplikasi, dan sistem untuk membantu UMKM bekerja lebih rapi: kasir, stok, laporan, dan digitalisasi usaha.",
  alternates: { canonical: "/artikel" },
  openGraph: { url: "/artikel" },
};

const PER_PAGE = 9;

export default function ArticlesPage({ searchParams }: PageProps<"/artikel">) {
  return (
    <main className="px-6 pt-12 pb-24 md:px-8 md:pt-16">
      <div className="mx-auto max-w-[1200px]">
        <Breadcrumb items={[{ label: "Artikel" }]} />
        <h1 className="mt-9 text-[clamp(36px,3.8vw,50px)] leading-[1.1] font-bold tracking-[-0.03em]">
          Artikel
        </h1>
        <p className="text-muted mt-3 max-w-[640px]">
          Tulisan seputar website, aplikasi, dan sistem untuk membantu usaha
          bekerja lebih rapi.
        </p>
        <Suspense fallback={<ArticleGridSkeleton />}>
          <ArticleList searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function ArticleList({
  searchParams,
}: {
  searchParams: PageProps<"/artikel">["searchParams"];
}) {
  await connection();
  const { halaman } = await searchParams;
  const all = await getArticles();
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(halaman) || 1));
  const articles = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  if (all.length === 0) {
    return (
      <p className="content-in text-muted mt-12">
        Belum ada artikel. Segera hadir.
      </p>
    );
  }
  return (
    <div className="content-in">
      <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>
      {pages > 1 ? (
        <nav
          aria-label="Halaman"
          className="mt-14 flex items-center gap-5 text-[15px]"
        >
          {page > 1 ? (
            <Link
              href={`/artikel?halaman=${page - 1}`}
              className="font-semibold hover:underline"
            >
              ← Sebelumnya
            </Link>
          ) : null}
          <span className="text-muted">
            Halaman {page} dari {pages}
          </span>
          {page < pages ? (
            <Link
              href={`/artikel?halaman=${page + 1}`}
              className="font-semibold hover:underline"
            >
              Berikutnya →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
