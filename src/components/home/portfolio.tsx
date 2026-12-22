import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import type { PublicProject } from "@/content/projects";
import { projectFacts } from "@/components/public/project-facts";

/** Bagian portofolio di beranda: proyek unggulan, plus tautan ke semua portofolio. */
export function Portfolio({
  projects,
  total,
}: {
  projects: PublicProject[];
  total: number;
}) {
  return (
    <section
      id="portofolio"
      className="content-in scroll-mt-20 px-6 py-24 md:px-8 md:py-32"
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
              key={project.slug}
              className={`flex flex-col items-center gap-10 lg:gap-18 ${index % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"}`}
            >
              <Reveal className="reveal-wipe w-full lg:w-[58%]">
                <div className="border-line overflow-hidden rounded-2xl border shadow-[0_20px_48px_rgba(28,61,18,0.10)]">
                  {project.cover ? (
                    <Image
                      src={project.cover.url}
                      alt={project.cover.alt}
                      width={project.cover.width}
                      height={project.cover.height}
                      sizes="(min-width: 1024px) 680px, 100vw"
                      className="h-auto w-full"
                    />
                  ) : null}
                </div>
              </Reveal>
              <div className="w-full lg:flex-1">
                {project.isConcept ? (
                  <span className="bg-sand text-muted mb-3 inline-block rounded-md px-2.5 py-1 text-[13px] font-semibold">
                    Proyek konsep
                  </span>
                ) : null}
                <h3 className="text-[32px] leading-[1.15] font-bold tracking-[-0.025em]">
                  {project.title}
                </h3>
                <p className="text-muted mt-3">{project.summary}</p>
                <dl className="mt-6 flex flex-wrap gap-x-9 gap-y-3 text-[15px]">
                  {projectFacts(project).map((fact) => (
                    <div key={fact.label}>
                      <dt className="text-muted text-[13px]">{fact.label}</dt>
                      <dd className="mt-0.5 font-semibold">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  href={`/portofolio/${project.slug}`}
                  className="text-brand mt-7 inline-block font-semibold hover:underline"
                >
                  Lihat studi kasus →
                </Link>
              </div>
            </article>
          ))}
        </div>

        {total > projects.length ? (
          <div className="mt-20 text-center">
            <Link
              href="/portofolio"
              className="border-line hover:bg-sage inline-block rounded-lg border px-6 py-3 font-semibold transition-colors"
            >
              Lihat semua portofolio ({total})
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
