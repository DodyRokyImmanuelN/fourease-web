import { Reveal } from "@/components/reveal";

const projects = [
  {
    title: "Sistem Kasir Apotek",
    description:
      "Aplikasi kasir (POS) untuk mencatat transaksi penjualan di apotek.",
    image: "Screenshot sistem kasir apotek",
    facts: [
      { label: "Industri", value: "Apotek" },
      { label: "Jenis", value: "Aplikasi web" },
      { label: "Tahun", value: "2026" },
    ],
  },
  {
    title: "ERP Skala Kecil",
    description:
      "Sistem internal untuk membantu operasional harian usaha klien.",
    image: "Screenshot ERP skala kecil",
    facts: [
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
            Beberapa proyek yang sudah kami kerjakan. Nama klien disamarkan dan
            tampilan sudah disesuaikan dari sistem aslinya.
          </p>
        </div>

        <div className="mt-16 flex flex-col gap-24">
          {projects.map((project, index) => (
            <article
              key={project.title}
              className={`flex flex-col items-center gap-10 lg:gap-18 ${index % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"}`}
            >
              <Reveal className="reveal-wipe w-full lg:w-[58%]">
                <div className="border-line text-muted flex aspect-[16/10] w-full items-center justify-center rounded-2xl border bg-[#f3f6f4] text-sm">
                  {project.image}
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
