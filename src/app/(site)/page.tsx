import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { About } from "@/components/home/about";
import { Contact } from "@/components/home/contact";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { LatestArticles } from "@/components/home/latest-articles";
import { Portfolio } from "@/components/home/portfolio";
import { Process } from "@/components/home/process";
import { Services } from "@/components/home/services";
import { JsonLd } from "@/components/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getArticles, getFaqs, getProjects } from "@/server/public-content";
import { getSiteConfig } from "@/server/site-config";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function Home() {
  const { whatsappNumber, contactEmail, instagramUrl } = getSiteConfig();

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/logo.png`,
          image: `${SITE_URL}/opengraph-image.png`,
          description:
            "Software house di Pekanbaru yang membuat website, aplikasi, dan sistem internal untuk UMKM dan usaha menengah.",
          email: contactEmail,
          telephone: `+${whatsappNumber}`,
          areaServed: "Indonesia",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Pekanbaru",
            addressRegion: "Riau",
            addressCountry: "ID",
          },
          ...(instagramUrl ? { sameAs: [instagramUrl] } : {}),
        }}
      />
      <Hero />
      <Services />
      <Suspense
        fallback={
          <section id="portofolio" aria-busy="true" className="min-h-[60vh]" />
        }
      >
        <HomePortfolio />
      </Suspense>
      <About />
      <Process />
      <Suspense fallback={null}>
        <HomeArticles />
      </Suspense>
      <Suspense
        fallback={
          <section id="faq" aria-busy="true" className="min-h-[480px]" />
        }
      >
        <HomeFaq />
      </Suspense>
      <Contact />
    </main>
  );
}

// Bagian di bawah membaca database saat ada pengunjung, lalu disimpan di cache
// sampai konten diubah di admin.

async function HomePortfolio() {
  await connection();
  const projects = await getProjects();
  const featured = projects.filter((project) => project.featured);
  const shown = (featured.length > 0 ? featured : projects).slice(0, 3);
  return <Portfolio projects={shown} total={projects.length} />;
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
