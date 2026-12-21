import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Highlight } from "@/components/highlight";
import { JsonLd } from "@/components/json-ld";
import { MarkO } from "@/components/mark-o";
import { cloverLeaves } from "@/lib/brand";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_PATH = "/layanan/sistem-internal";

export const metadata: Metadata = {
  title: "Sistem Internal untuk Usaha",
  description:
    "Kasir, stok, pembelian, CRM, dan HRIS dalam satu sistem yang dibuat mengikuti alur kerja usaha Anda. Dikerjakan oleh Fourease, software house di Pekanbaru.",
  alternates: { canonical: PAGE_PATH },
  openGraph: { url: PAGE_PATH },
};

const problems = [
  {
    title: "Stok tidak sesuai catatan",
    description:
      "Selisih stok baru ketahuan saat stock opname dan sulit dilacak penyebabnya.",
  },
  {
    title: "Laporan butuh waktu lama",
    description:
      "Data penjualan tersebar di nota, chat, dan beberapa file spreadsheet.",
  },
  {
    title: "Data pelanggan tidak tercatat",
    description:
      "Riwayat pembelian pelanggan hanya diingat oleh karyawan tertentu.",
  },
  {
    title: "Absensi dan gaji dihitung manual",
    description:
      "Rawan salah hitung dan menyita waktu admin setiap akhir bulan.",
  },
];

const modules = [
  {
    title: "Kasir (POS)",
    description: "Transaksi penjualan, struk, dan rekap kas per shift.",
  },
  {
    title: "Stok Barang",
    description:
      "Pencatatan barang masuk dan keluar, dengan pengingat saat stok menipis.",
  },
  {
    title: "Pembelian",
    description:
      "Pesanan ke pemasok dan status pengirimannya dalam satu daftar.",
  },
  {
    title: "Penjualan & Laporan",
    description: "Laporan harian hingga bulanan yang bisa dibuka kapan saja.",
  },
  {
    title: "CRM Pelanggan",
    description: "Riwayat pembelian dan kontak pelanggan tersimpan di sistem.",
  },
  {
    title: "HRIS",
    description: "Data karyawan, absensi, cuti, dan penggajian di satu tempat.",
  },
];

const h2Class =
  "text-[clamp(32px,3.4vw,46px)] leading-[1.12] font-bold tracking-[-0.025em]";

export default function SistemInternalPage() {
  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Beranda",
              item: `${SITE_URL}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Layanan",
              item: `${SITE_URL}/#layanan`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: "Sistem Internal",
              item: `${SITE_URL}${PAGE_PATH}`,
            },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Pembuatan Sistem Internal",
          serviceType:
            "Pengembangan software sistem internal (POS, stok, ERP, CRM, HRIS)",
          provider: {
            "@type": "ProfessionalService",
            name: SITE_NAME,
            url: `${SITE_URL}/`,
          },
          areaServed: "Indonesia",
          url: `${SITE_URL}${PAGE_PATH}`,
        }}
      />
      <section className="overflow-hidden px-6 pt-12 pb-24 md:px-8 md:pt-16">
        <div className="mx-auto max-w-[1200px]">
          <nav aria-label="Breadcrumb" className="text-muted mb-9 text-sm">
            <ol className="flex flex-wrap gap-2">
              <li>
                <Link href="/" className="hover:text-brand">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/#layanan" className="hover:text-brand">
                  Layanan
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ink font-semibold">
                Sistem Internal
              </li>
            </ol>
          </nav>

          <div className="grid items-center gap-16 md:grid-cols-[1.15fr_1fr]">
            <div>
              <h1 className="isolate text-[clamp(38px,4vw,56px)] leading-[1.1] font-bold tracking-[-0.03em]">
                Kasir, stok, pembelian, dan karyawan dalam{" "}
                <Highlight>satu sistem</Highlight>
              </h1>
              <p className="text-muted mt-6 max-w-[540px] text-lg">
                Sistem internal yang dibuat mengikuti alur kerja tim Anda,
                sehingga data operasional tercatat rapi dan laporan bisa dibuka
                kapan saja.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link
                  href="/#kontak"
                  className="bg-brand hover:bg-brand-dark rounded-lg px-7 py-4 font-semibold text-white transition-colors"
                >
                  Konsultasi Sekarang
                </Link>
                <a
                  href="#modul"
                  className="text-brand font-semibold hover:underline"
                >
                  Lihat modul <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>

            <div className="relative">
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                className="anim-bloom absolute -top-[90px] -right-[110px] size-[480px]"
              >
                {cloverLeaves.map((d, i) => (
                  <path key={d} d={d} fill={i === 0 ? "#d4eac6" : "#e5f1dd"} />
                ))}
              </svg>
              <div className="anim-rise border-line relative overflow-hidden rounded-[14px] border shadow-[0_28px_64px_rgba(28,61,18,0.16)]">
                <Image
                  src="/portofolio/erp-gudang.webp"
                  alt="Contoh dashboard sistem gudang dengan stok per gudang, produksi, pembelian, dan laporan keuangan"
                  width={1600}
                  height={1000}
                  sizes="(min-width: 768px) 540px, 100vw"
                  loading="eager"
                  fetchPriority="high"
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sand px-6 py-24 md:px-8 md:py-28">
        <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-22">
          <div>
            <h2 className={h2Class}>Tanda usaha Anda butuh sistem internal</h2>
            <p className="text-muted mt-3.5 max-w-[380px]">
              Jika salah satu kondisi ini terjadi, sistem internal bisa membantu
              tim Anda bekerja lebih rapi.
            </p>
          </div>
          <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {problems.map((problem) => (
              <li key={problem.title} className="flex gap-3.5">
                <MarkO className="text-brand mt-1.5 size-3.5 shrink-0" />
                <div>
                  <p className="text-lg font-semibold">{problem.title}</p>
                  <p className="text-muted mt-1">{problem.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="modul" className="scroll-mt-20 px-6 py-24 md:px-8 md:py-30">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
            <h2 className={h2Class}>Modul yang tersedia</h2>
            <p className="text-muted max-w-[460px]">
              Mulai dari modul yang paling dibutuhkan, lalu tambahkan modul lain
              seiring berkembangnya usaha. Setiap modul dilengkapi hak akses per
              peran.
            </p>
          </div>
          <div className="mt-12 grid gap-x-14 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((module) => (
              <div key={module.title} className="border-line border-t py-6">
                <h3 className="text-[22px] leading-[1.3] font-bold tracking-[-0.015em]">
                  {module.title}
                </h3>
                <p className="text-muted mt-1.5">{module.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sage px-6 py-24 md:px-8 md:py-26">
        <div className="mx-auto max-w-[1200px]">
          <h2 className={h2Class}>Contoh proyek</h2>
          <div className="mt-10 flex flex-col items-center gap-10 lg:flex-row lg:gap-18">
            <div className="border-line w-full overflow-hidden rounded-2xl border bg-white shadow-[0_20px_48px_rgba(28,61,18,0.10)] lg:w-[58%]">
              <Image
                src="/portofolio/kasir-apotek.webp"
                alt="Tampilan halaman kasir apotek dengan daftar obat, keranjang belanja, dan pembayaran QRIS"
                width={1600}
                height={1000}
                sizes="(min-width: 1024px) 680px, 100vw"
                className="h-auto w-full"
              />
            </div>
            <div className="w-full lg:flex-1">
              <h3 className="text-[32px] leading-[1.15] font-bold tracking-[-0.025em]">
                Sistem Kasir Apotek
              </h3>
              <p className="text-muted mt-3">
                Aplikasi kasir dan stok apotek dengan stok per batch, pengingat
                kedaluwarsa, shift kasir, dan laporan laba. Nama klien
                disamarkan dan tampilan didesain ulang dengan data contoh.
              </p>
              <Link
                href="/#portofolio"
                className="text-brand mt-6 inline-block font-semibold hover:underline"
              >
                Lihat portofolio lainnya <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-brand-dark relative overflow-hidden px-6 py-24 text-white md:px-8 md:py-26">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="absolute -top-45 -right-35 size-[560px]"
        >
          {cloverLeaves.map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="#27511a"
              strokeWidth="0.8"
            />
          ))}
        </svg>
        <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-7">
          <div className="max-w-[560px]">
            <h2 className={h2Class}>Ceritakan alur kerja usaha Anda</h2>
            <p className="mt-3 text-[#c3d1bd]">
              Kami bantu memilih modul yang paling dibutuhkan untuk tahap
              pertama. Admin kami membalas paling lambat 1x24 jam di hari kerja.
            </p>
          </div>
          <Link
            href="/#kontak"
            className="text-brand-dark hover:bg-sage rounded-lg bg-white px-7 py-4 font-semibold transition-colors"
          >
            Konsultasi Sekarang
          </Link>
        </div>
      </section>
    </main>
  );
}
