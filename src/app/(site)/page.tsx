import type { Metadata } from "next";
import { About } from "@/components/home/about";
import { Contact } from "@/components/home/contact";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { Portfolio } from "@/components/home/portfolio";
import { Process } from "@/components/home/process";
import { Services } from "@/components/home/services";
import { JsonLd } from "@/components/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getSiteConfig } from "@/server/site-config";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function Home() {
  const { whatsappNumber, contactEmail } = getSiteConfig();

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/icon.svg`,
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
        }}
      />
      <Hero />
      <Services />
      <Portfolio />
      <About />
      <Process />
      <Faq />
      <Contact />
    </main>
  );
}
