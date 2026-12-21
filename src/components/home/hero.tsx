import Image from "next/image";
import { Highlight } from "@/components/highlight";
import { HeroWatcher } from "@/components/home/hero-watcher";
import { cloverLeaves } from "@/lib/brand";

export function Hero() {
  return (
    <section className="overflow-hidden px-6 pt-16 pb-24 md:px-8 md:pt-20">
      <HeroWatcher />
      <div className="mx-auto grid max-w-[1200px] items-center gap-16 md:grid-cols-[1.15fr_1fr]">
        <div>
          <h1 className="isolate text-[clamp(38px,4vw,56px)] leading-[1.1] font-bold tracking-[-0.03em]">
            Website, aplikasi, dan sistem internal yang dibuat sesuai kebutuhan{" "}
            <Highlight>usaha Anda</Highlight>
          </h1>
          <p className="text-muted mt-6 max-w-[540px] text-lg">
            Fourease adalah software house untuk UMKM dan usaha menengah. Kami
            merancang software yang mengikuti cara kerja tim Anda, mulai dari
            kasir dan stok sampai laporan bulanan.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <a
              href="#kontak"
              className="bg-brand hover:bg-brand-dark rounded-lg px-7 py-4 font-semibold text-white transition-colors"
            >
              Konsultasi Sekarang
            </a>
            <a
              href="#portofolio"
              className="text-brand font-semibold hover:underline"
            >
              Lihat portofolio <span aria-hidden="true">→</span>
            </a>
          </div>
          <p className="text-muted mt-5 text-sm">
            Admin kami membalas paling lambat 1x24 jam di hari kerja.
          </p>
        </div>

        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="anim-bloom absolute -top-[90px] -right-[110px] h-[480px] w-[480px]"
          >
            {cloverLeaves.map((d, i) => (
              <path key={d} d={d} fill={i === 0 ? "#d4eac6" : "#e5f1dd"} />
            ))}
          </svg>
          <div className="anim-rise border-line relative overflow-hidden rounded-[14px] border shadow-[0_28px_64px_rgba(28,61,18,0.16)]">
            <Image
              src="/portofolio/dashboard-apotek.webp"
              alt="Contoh dashboard sistem kasir apotek buatan Fourease dengan ringkasan penjualan, tren mingguan, dan stok yang segera kedaluwarsa"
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
    </section>
  );
}
