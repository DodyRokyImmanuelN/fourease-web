import Image from "next/image";
import { Reveal } from "@/components/reveal";

const projects = [
  {
    title: "Sistem Kasir Apotek",
    description:
      "Aplikasi kasir dan stok apotek: pindai barcode, promo dan member, stok per batch dengan pengingat kedaluwarsa, shift kasir, sampai laporan laba.",
    image: {
      src: "/portofolio/kasir-apotek.webp",
      alt: "Tampilan halaman kasir apotek dengan daftar obat, keranjang belanja, dan pembayaran QRIS",
    },
    facts: [
      { label: "Industri", value: "Apotek" },
      { label: "Jenis", value: "Aplikasi desktop" },
      { label: "Tahun", value: "2026" },
    ],
  },
  {
    title: "ERP Gudang Ekspor-Impor",
    description:
      "Sistem internal untuk usaha ekspor-impor ambal dan perabotan rumah: stok di beberapa gudang, pembelian, produksi, penjualan, kasir, dan laporan keuangan.",
    image: {
      src: "/portofolio/erp-gudang.webp",
      alt: "Tampilan dashboard gudang dengan daftar stok ambal dan perabotan, status produksi, pembelian, dan laporan keuangan",
    },
    facts: [
      { label: "Industri", value: "Ekspor-impor" },
      { label: "Jenis", value: "Sistem internal" },
      { label: "Layanan", value: "ERP" },
    ],
  },
];

export function Portfolio() {
  return (
    <section
      id="portofolio"
      className="scroll-mt-20 px-6 py-24 md:px-8 md:py-32"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-[640px]">
          <h2 className="text-[clamp(32px,3.4vw,46px)] leading-[1.12] font-bold tracking-[-0.025em]">
            Portofolio
          </h2>
          <p className="text-muted mt-3.5">
            Beberapa proyek yang sudah kami kerjakan. Nama klien disamarkan,
            tampilan didesain ulang dari sistem aslinya, dan semua data di
            gambar adalah data contoh.
          </p>
        </div>

        <div className="mt-16 flex flex-col gap-24">
          {projects.map((project, index) => (
            <article
              key={project.title}
              className={`flex flex-col items-center gap-10 lg:gap-18 ${index % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"}`}
            >
              <Reveal className="reveal-wipe w-full lg:w-[58%]">
                <div className="border-line overflow-hidden rounded-2xl border shadow-[0_20px_48px_rgba(11,61,42,0.10)]">
                  <Image
                    src={project.image.src}
                    alt={project.image.alt}
                    width={1600}
                    height={1000}
                    sizes="(min-width: 1024px) 680px, 100vw"
                    className="h-auto w-full"
                  />
                </div>
              </Reveal>
              <div className="w-full lg:flex-1">
                <h3 className="text-[32px] leading-[1.15] font-bold tracking-[-0.025em]">
                  {project.title}
                </h3>
                <p className="text-muted mt-3">{project.description}</p>
                <dl className="mt-6 flex flex-wrap gap-x-9 gap-y-3 text-[15px]">
                  {project.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt className="text-muted text-[13px]">{fact.label}</dt>
                      <dd className="mt-0.5 font-semibold">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
