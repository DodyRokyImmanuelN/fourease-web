import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="px-6 py-28 text-center md:py-36">
        <p className="text-brand font-semibold">404</p>
        <h1 className="mt-3 text-[clamp(30px,3.4vw,44px)] font-bold tracking-[-0.025em]">
          Halaman tidak ditemukan
        </h1>
        <p className="text-muted mx-auto mt-3 max-w-[480px]">
          Alamat yang kamu buka mungkin salah ketik atau halamannya sudah
          dipindahkan.
        </p>
        <Link
          href="/"
          className="bg-brand hover:bg-brand-dark mt-8 inline-block rounded-lg px-6 py-3 font-semibold text-white transition-colors"
        >
          Kembali ke beranda
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
