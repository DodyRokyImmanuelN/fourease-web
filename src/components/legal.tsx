import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { RichContent } from "@/components/rich-content";
import type { LegalSlug } from "@/content/pages";
import { formatDate, getLegalPage } from "@/server/public-content";
import { LegalBodySkeleton } from "@/components/skeletons";

/**
 * Halaman Kebijakan Privasi dan Syarat & Ketentuan. Isinya diambil dari versi
 * terbaru di database (diedit di admin), dengan tanggal versi sebagai
 * "Terakhir diperbarui".
 */
export function LegalPage({ slug, title }: { slug: LegalSlug; title: string }) {
  return (
    <main className="px-6 pt-12 pb-24 md:px-8 md:pt-16">
      <article className="mx-auto max-w-[760px]">
        <nav aria-label="Breadcrumb" className="text-muted mb-9 text-sm">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/" className="hover:text-brand">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink font-semibold">
              {title}
            </li>
          </ol>
        </nav>

        <h1 className="text-[clamp(36px,3.8vw,50px)] leading-[1.1] font-bold tracking-[-0.03em]">
          {title}
        </h1>
        <Suspense fallback={<LegalBodySkeleton />}>
          <LegalBody slug={slug} />
        </Suspense>
      </article>
    </main>
  );
}

async function LegalBody({ slug }: { slug: LegalSlug }) {
  await connection();
  const page = await getLegalPage(slug);
  return (
    <div className="content-in">
      <p className="text-muted mt-3 text-sm">
        Terakhir diperbarui: {formatDate(page.updatedAt)}
      </p>
      <RichContent doc={page.content} variant="legal" className="mt-4" />
    </div>
  );
}
