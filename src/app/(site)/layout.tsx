import { ScrollState } from "@/components/scroll-state";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";

/** Kerangka halaman publik: header, footer, tombol WhatsApp. Halaman admin tidak memakainya. */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
      <WhatsAppButton />
      <ScrollState />
    </>
  );
}
