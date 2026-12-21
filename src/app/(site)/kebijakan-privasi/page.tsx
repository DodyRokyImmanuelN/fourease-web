import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";

const PAGE_PATH = "/kebijakan-privasi";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan Privasi Fourease: data yang kami kumpulkan, tujuan penggunaannya, cara kami melindunginya, dan hak Anda sebagai pemilik data.",
  alternates: { canonical: PAGE_PATH },
  openGraph: { url: PAGE_PATH },
};

export default function KebijakanPrivasiPage() {
  return <LegalPage slug="kebijakan-privasi" title="Kebijakan Privasi" />;
}
