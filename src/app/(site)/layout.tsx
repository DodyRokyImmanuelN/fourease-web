import { Suspense } from "react";
import { MetaPixel } from "@/components/meta-pixel";
import { ScrollState } from "@/components/scroll-state";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getSiteConfig } from "@/server/site-config";

/** Kerangka halaman publik: header, footer, tombol WhatsApp. Halaman admin tidak memakainya. */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { metaPixelId } = getSiteConfig();

  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
      <WhatsAppButton />
      <ScrollState />
      {metaPixelId && (
        <Suspense fallback={null}>
          <MetaPixel pixelId={metaPixelId} />
        </Suspense>
      )}
    </>
  );
}
