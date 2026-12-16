import type { ReactNode } from "react";

const ringPaths = [
  "M0.29 13.29 A13 13 0 0 1 13.29 0.29 L13.29 7.09 A6.2 6.2 0 0 0 7.09 13.29 Z",
  "M14.71 0.29 A13 13 0 0 1 27.71 13.29 L20.91 13.29 A6.2 6.2 0 0 0 14.71 7.09 Z",
  "M27.71 14.71 A13 13 0 0 1 14.71 27.71 L14.71 20.91 A6.2 6.2 0 0 0 20.91 14.71 Z",
  "M13.29 27.71 A13 13 0 0 1 0.29 14.71 L7.09 14.71 A6.2 6.2 0 0 0 13.29 20.91 Z",
];

function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 300 20"
        preserveAspectRatio="none"
        className="absolute -bottom-[0.1em] -left-[2%] -z-10 h-[0.34em] w-[104%]"
      >
        <path
          d="M4 13 C 70 6, 150 5, 296 10"
          stroke="#f2c94c"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function Hero() {
  return (
    <section className="overflow-hidden px-6 pt-16 pb-24 md:px-8 md:pt-20">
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
            viewBox="0 0 28 28"
            className="absolute -top-[90px] -right-[110px] h-[480px] w-[480px]"
          >
            {ringPaths.map((d, i) => (
              <path key={d} d={d} fill={i === 0 ? "#cfe5d6" : "#e1eee5"} />
            ))}
          </svg>
          <div className="border-line text-muted relative flex aspect-[16/10] items-center justify-center rounded-[14px] border bg-[#f3f6f4] text-sm shadow-[0_28px_64px_rgba(11,61,42,0.16)]">
            Screenshot proyek unggulan
          </div>
        </div>
      </div>
    </section>
  );
}
