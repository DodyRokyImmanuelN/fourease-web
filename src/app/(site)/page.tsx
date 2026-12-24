import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Contact } from "@/components/home/contact";
import { Faq } from "@/components/home/faq";
import { FeaturedProject } from "@/components/home/featured-project";
import { Hero } from "@/components/home/hero";
import { LatestArticles } from "@/components/home/latest-articles";
import { Problems } from "@/components/home/problems";
import { SystemDemo } from "@/components/home/system-demo";
import { SystemStrip } from "@/components/home/system-strip";
import { JsonLd } from "@/components/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getArticles, getFaqs, getProjects } from "@/server/public-content";
import { getSiteConfig } from "@/server/site-config";
import { HomeFaqSkeleton } from "@/components/skeletons";
import "./beranda.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

/** Proyek yang ditampilkan di beranda. Kalau tidak ada, tautannya ke daftar. */
const FEATURED_SLUG = "erp-gudang-ekspor-impor";

export default function Home() {
  const { whatsappNumber, contactEmail, instagramUrl } = getSiteConfig();

  return (
    <main className="beranda">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/logo.png`,
          image: `${SITE_URL}/opengraph-image.png`,
          description:
            "Software house yang membuat website, aplikasi, dan sistem internal untuk UMKM dan usaha menengah.",
          email: contactEmail,
          telephone: `+${whatsappNumber}`,
          areaServed: "Indonesia",
          ...(instagramUrl ? { sameAs: [instagramUrl] } : {}),
        }}
      />
      <Hero />
      <SystemStrip />
      <SystemDemo />
      <Problems />
      <Suspense fallback={<FeaturedProject href="/portofolio" />}>
        <HomeProject />
      </Suspense>
      <Suspense fallback={null}>
        <HomeArticles />
      </Suspense>
      <Suspense fallback={<HomeFaqSkeleton />}>
        <HomeFaq />
      </Suspense>
      <Contact />
    </main>
  );
}

// Bagian di bawah membaca database saat ada pengunjung, lalu disimpan di cache
// sampai konten diubah di admin.

async function HomeProject() {
  await connection();
  const projects = await getProjects();
  const exists = projects.some((project) => project.slug === FEATURED_SLUG);
  return (
    <FeaturedProject
      href={exists ? `/portofolio/${FEATURED_SLUG}` : "/portofolio"}
    />
  );
}

async function HomeArticles() {
  await connection();
  const articles = await getArticles();
  return <LatestArticles articles={articles.slice(0, 3)} />;
}

async function HomeFaq() {
  await connection();
  return <Faq items={await getFaqs()} />;
}
