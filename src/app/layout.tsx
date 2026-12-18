import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { ScrollState } from "@/components/scroll-state";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Fourease | Jasa Pembuatan Website & Aplikasi di Pekanbaru",
    template: "%s | Fourease",
  },
  description:
    "Fourease adalah software house di Pekanbaru yang membuat website, aplikasi web dan mobile, serta sistem internal seperti kasir, stok, ERP, dan HRIS untuk UMKM dan usaha menengah.",
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: SITE_NAME,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="text-ink bg-white font-sans">
        <SiteHeader />
        {children}
        <SiteFooter />
        <WhatsAppButton />
        <ScrollState />
      </body>
    </html>
  );
}
