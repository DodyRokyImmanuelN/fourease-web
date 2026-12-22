import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/json-ld";
import { ArticleCard } from "@/components/public/article-card";
import { Breadcrumb, CtaBox } from "@/components/public/breadcrumb";
import { RichContent } from "@/components/rich-content";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { formatDate, getArticle, getArticles } from "@/server/public-content";
import { ArticleDetailSkeleton } from "@/components/skeletons";

export async function generateMetadata({
  params,
}: PageProps<"/artikel/[slug]">): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Artikel tidak ditemukan" };
  const path = `/artikel/${article.slug}`;
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      ...(article.cover ? { images: [{ url: article.cover.url }] } : {}),
    },
  };
}

export default function ArticlePage({ params }: PageProps<"/artikel/[slug]">) {
  return (
    <main className="px-6 pt-12 pb-24 md:px-8 md:pt-16">
      <Suspense fallback={<ArticleDetailSkeleton />}>
        <ArticleDetail params={params} />
      </Suspense>
    </main>
  );
}

async function ArticleDetail({
  params,
}: {
  params: PageProps<"/artikel/[slug]">["params"];
}) {
  await connection();
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const others = (await getArticles())
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);
  const url = `${SITE_URL}/artikel/${article.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishedAt.toISOString(),
          dateModified: article.updatedAt.toISOString(),
          mainEntityOfPage: url,
          url,
          ...(article.cover
            ? { image: `${SITE_URL}${article.cover.url}` }
            : {}),
          author: article.authorName
            ? { "@type": "Person", name: article.authorName }
            : { "@type": "Organization", name: SITE_NAME },
          publisher: {
            "@type": "Organization",
            name: SITE_NAME,
            logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.svg` },
          },
        }}
      />
      <article className="content-in mx-auto max-w-[760px]">
        <Breadcrumb
          items={[
            { label: "Artikel", href: "/artikel" },
            { label: article.title },
          ]}
        />
        <h1 className="mt-9 text-[clamp(32px,3.6vw,46px)] leading-[1.12] font-bold tracking-[-0.03em]">
          {article.title}
        </h1>
        <p className="text-muted mt-4 text-[15px]">
          <time dateTime={article.publishedAt.toISOString()}>
            {formatDate(article.publishedAt)}
          </time>
          {article.authorName ? ` · ${article.authorName}` : ""} ·{" "}
          {article.readingMinutes} menit baca
        </p>
        {article.cover ? (
          <Image
            src={article.cover.url}
            alt={article.cover.alt}
            width={article.cover.width}
            height={article.cover.height}
            sizes="(min-width: 800px) 760px, 100vw"
            priority
            className="border-line mt-9 h-auto w-full rounded-2xl border"
          />
        ) : null}
        <RichContent doc={article.content} className="mt-6" />
        <CtaBox
          title="Mau usaha Anda bekerja lebih rapi?"
          text="Ceritakan masalah yang sedang dihadapi. Konsultasi awal dengan tim Fourease tidak dipungut biaya."
        />
      </article>
      {others.length > 0 ? (
        <section className="mx-auto mt-24 max-w-[1200px]">
          <h2 className="text-[28px] font-bold tracking-[-0.02em]">
            Artikel lainnya
          </h2>
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((item) => (
              <ArticleCard key={item.slug} article={item} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
