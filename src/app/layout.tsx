import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Patrick_Hand,
  Plus_Jakarta_Sans,
} from "next/font/google";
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

/** Hanya untuk tulisan tangan di gambar buku stok (beranda). */
const hand = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-patrick",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Fourease | Jasa Pembuatan Website, Aplikasi & Sistem Internal",
    template: "%s | Fourease",
  },
  description:
    "Fourease adalah software house yang membuat website, aplikasi web dan mobile, serta sistem internal seperti kasir, stok, ERP, dan HRIS untuk UMKM dan usaha menengah.",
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
      className={`${bricolage.variable} ${jakarta.variable} ${hand.variable} h-full antialiased`}
    >
      <body className="text-ink bg-white font-sans">{children}</body>
    </html>
  );
}
