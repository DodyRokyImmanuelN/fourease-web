import Link from "next/link";
import { ArticleCard } from "@/components/public/article-card";
import type { PublicArticleCard } from "@/content/articles";

export function LatestArticles({
  articles,
}: {
  articles: PublicArticleCard[];
}) {
  if (articles.length === 0) return null;
  return (
    <section id="artikel" className="scroll-mt-20 px-6 py-24 md:px-8 md:py-28">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(32px,3.4vw,46px)] leading-[1.12] font-bold tracking-[-0.025em]">
            Artikel terbaru
          </h2>
          <Link
            href="/artikel"
            className="text-brand font-semibold hover:underline"
          >
            Lihat semua artikel →
          </Link>
        </div>
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      </div>
    </section>
  );
}
