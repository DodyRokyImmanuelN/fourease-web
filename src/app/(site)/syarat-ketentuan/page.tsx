import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";

const PAGE_PATH = "/syarat-ketentuan";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan Ketentuan penggunaan situs dan layanan Fourease, software house pembuatan website, aplikasi, dan sistem internal.",
  alternates: { canonical: PAGE_PATH },
  openGraph: { url: PAGE_PATH },
};

export default function SyaratKetentuanPage() {
  return <LegalPage slug="syarat-ketentuan" title="Syarat & Ketentuan" />;
}
