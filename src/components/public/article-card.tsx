import Image from "next/image";
import Link from "next/link";
import type { PublicArticleCard } from "@/content/articles";
import { formatDate } from "@/server/public-content";

export function ArticleCard({ article }: { article: PublicArticleCard }) {
  return (
    <article className="group">
      <Link href={`/artikel/${article.slug}`} className="block">
        <div className="border-line bg-sage aspect-[16/10] overflow-hidden rounded-xl border">
          {article.cover ? (
            <Image
              src={article.cover.url}
              alt={article.cover.alt}
              width={article.cover.width}
              height={article.cover.height}
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : null}
        </div>
        <p className="text-muted mt-4 text-[14px]">
          <time dateTime={article.publishedAt.toISOString()}>
            {formatDate(article.publishedAt)}
          </time>{" "}
          · {article.readingMinutes} menit baca
        </p>
        <h3 className="group-hover:text-brand mt-1.5 text-[21px] leading-snug font-bold transition-colors">
          {article.title}
        </h3>
        <p className="text-muted mt-2 line-clamp-3">{article.excerpt}</p>
      </Link>
    </article>
  );
}
