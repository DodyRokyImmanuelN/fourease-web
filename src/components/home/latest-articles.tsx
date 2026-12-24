import Image from "next/image";
import Link from "next/link";
import type { PublicArticleCard } from "@/content/articles";

/**
 * Artikel terbaru. Foto sampul dibingkai seperti foto cetak di atas warna kita,
 * supaya foto apa pun yang diunggah tetap senada dengan halaman.
 */
export function LatestArticles({
  articles,
}: {
  articles: PublicArticleCard[];
}) {
  if (articles.length === 0) return null;
  return (
    <section id="artikel" className="wrap section-tail content-in">
      <div className="heading">
        <h2>Bacaan singkat</h2>
      </div>
      <div className={`articles articles-${articles.length}`}>
        {articles.map((article) => (
          <article key={article.slug}>
            <Link href={`/artikel/${article.slug}`}>
              <div className="article-cover">
                {article.cover ? (
                  <Image
                    src={article.cover.url}
                    alt={article.cover.alt}
                    width={article.cover.width}
                    height={article.cover.height}
                    sizes="(min-width: 800px) 480px, 78vw"
                  />
                ) : null}
              </div>
              <h3>{article.title}</h3>
            </Link>
          </article>
        ))}
      </div>
      <Link className="more" href="/artikel">
        Lihat semua artikel →
      </Link>
    </section>
  );
}
