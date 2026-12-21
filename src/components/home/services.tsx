import Link from "next/link";
import { MarkO } from "@/components/mark-o";

const modules = [
  "Kasir (POS) dan stok barang",
  "ERP dan pembelian",
  "CRM pelanggan",
  "HRIS: absensi dan penggajian",
];

const otherServices = [
  {
    title: "Website & Company Profile",
    description:
      "Website resmi yang memperkenalkan usaha Anda, mudah ditemukan di Google, dan memudahkan calon pelanggan menghubungi Anda.",
    items: "Company profile · Katalog produk · Landing page",
    background: "bg-white",
  },
  {
    title: "Aplikasi Web & Mobile",
    description:
      "Aplikasi untuk melayani pelanggan, seperti pemesanan, pembayaran, dan pelacakan pesanan.",
    items: "Pemesanan online · Pembayaran · Pelacakan pesanan",
    background: "bg-sage",
  },
];

export function Services() {
  return (
    <section
      id="layanan"
      className="bg-sand scroll-mt-20 px-6 py-24 md:px-8 md:py-28"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 className="text-[clamp(32px,3.4vw,46px)] leading-[1.12] font-bold tracking-[-0.025em]">
            Layanan Kami
          </h2>
          <p className="text-muted max-w-[440px]">
            Belum tahu butuh yang mana? Ceritakan masalah yang ingin
            diselesaikan, kami bantu menentukan bentuk software yang paling
            sesuai.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <Link
            href="/layanan/sistem-internal"
            className="bg-brand-dark flex flex-col gap-4 rounded-[22px] p-8 text-white transition-transform duration-300 hover:-translate-y-1 md:p-10"
          >
            <h3 className="text-[34px] leading-[1.15] font-bold tracking-[-0.025em]">
              Sistem Internal
            </h3>
            <p className="max-w-[520px] text-[#c3d1bd]">
              Sistem untuk mengelola operasional harian dalam satu tempat,
              dibuat mengikuti alur kerja tim Anda.
            </p>
            <ul className="mt-2 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {modules.map((module) => (
                <li key={module} className="flex gap-2.5">
                  <MarkO className="text-highlight mt-1.5 size-3 shrink-0" />
                  <span>{module}</span>
                </li>
              ))}
            </ul>
            <span className="text-highlight mt-auto pt-4 font-semibold">
              Lihat detail sistem internal <span aria-hidden="true">→</span>
            </span>
          </Link>

          <div className="flex flex-col gap-5">
            {otherServices.map((service) => (
              <a
                key={service.title}
                href="#kontak"
                className={`border-line flex flex-1 flex-col gap-2.5 rounded-[14px] border p-7 transition-transform duration-300 hover:-translate-y-1 ${service.background}`}
              >
                <h3 className="text-2xl leading-[1.2] font-bold tracking-[-0.02em]">
                  {service.title}
                </h3>
                <p className="text-muted">{service.description}</p>
                <p className="text-brand text-sm font-semibold">
                  {service.items}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
