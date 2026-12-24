import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Pagination, paginate } from "@/components/public/pagination";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumb, CtaBox } from "@/components/public/breadcrumb";
import {
  CATEGORY_LABEL,
  projectFacts,
} from "@/components/public/project-facts";
import { getProjects } from "@/server/public-content";
import { ProjectGridSkeleton } from "@/components/skeletons";

export const metadata: Metadata = {
  title: "Portofolio",
  description:
    "Portofolio Fourease: website, aplikasi, dan sistem internal (kasir, stok, ERP) yang kami buat untuk UMKM dan perusahaan.",
  alternates: { canonical: "/portofolio" },
  openGraph: { url: "/portofolio" },
};

const PER_PAGE = 9;

const FILTERS = [
  { value: "", label: "Semua" },
  { value: "website", label: "Website" },
  { value: "aplikasi", label: "Aplikasi" },
  { value: "sistem-internal", label: "Sistem internal" },
];

export default function PortfolioPage({
  searchParams,
}: PageProps<"/portofolio">) {
  return (
    <main className="px-6 pt-12 pb-24 md:px-8 md:pt-16">
      <div className="mx-auto max-w-[1200px]">
        <Breadcrumb items={[{ label: "Portofolio" }]} />
        <h1 className="mt-9 text-[clamp(36px,3.8vw,50px)] leading-[1.1] font-bold tracking-[-0.03em]">
          Portofolio
        </h1>
        <p className="text-muted mt-3 max-w-[640px]">
          Sistem dan website yang sudah kami kerjakan.
        </p>
        <Suspense fallback={<ProjectGridSkeleton />}>
          <ProjectGrid searchParams={searchParams} />
        </Suspense>
        <CtaBox
          title="Punya kebutuhan serupa?"
          text="Ceritakan masalah di usaha Anda. Kami bantu tentukan solusi yang paling pas, tanpa biaya konsultasi."
        />
      </div>
    </main>
  );
}

async function ProjectGrid({
  searchParams,
}: {
  searchParams: PageProps<"/portofolio">["searchParams"];
}) {
  await connection();
  const { kategori, halaman } = await searchParams;
  const active = typeof kategori === "string" ? kategori : "";
  const all = await getProjects();
  const {
    items: projects,
    page,
    pages,
  } = paginate(
    active ? all.filter((p) => p.category === active) : all,
    halaman,
    PER_PAGE,
  );
  const pageHref = (n: number) => {
    const params = new URLSearchParams();
    if (active) params.set("kategori", active);
    if (n > 1) params.set("halaman", String(n));
    return params.size > 0 ? `/portofolio?${params}` : "/portofolio";
  };

  return (
    <div className="content-in">
      <nav aria-label="Filter kategori" className="mt-10 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const selected = filter.value === active;
          return (
            <Link
              key={filter.value}
              href={
                filter.value
                  ? `/portofolio?kategori=${filter.value}`
                  : "/portofolio"
              }
              aria-current={selected ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors ${selected ? "bg-brand border-brand text-white" : "border-line hover:bg-sage bg-white"}`}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>
      {projects.length === 0 ? (
        <p className="text-muted mt-12">Belum ada proyek di kategori ini.</p>
      ) : (
        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <article key={project.slug} className="group">
              <Link href={`/portofolio/${project.slug}`} className="block">
                <div className="border-line bg-sage aspect-[16/10] overflow-hidden rounded-xl border">
                  {project.cover ? (
                    <Image
                      src={project.cover.url}
                      alt={project.cover.alt}
                      width={project.cover.width}
                      height={project.cover.height}
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : null}
                </div>
                <p className="text-muted mt-4 text-[14px]">
                  {[
                    CATEGORY_LABEL[project.category],
                    ...projectFacts(project).map((f) => f.value),
                  ]
                    .filter(
                      (value, index, list) => list.indexOf(value) === index,
                    )
                    .join(" · ")}
                  {project.isConcept ? " · Proyek konsep" : ""}
                </p>
                <h2 className="group-hover:text-brand mt-1.5 text-[22px] leading-snug font-bold transition-colors">
                  {project.title}
                </h2>
                <p className="text-muted mt-2 line-clamp-3">
                  {project.summary}
                </p>
              </Link>
            </article>
          ))}
        </div>
      )}
      <Pagination page={page} pages={pages} href={pageHref} />
    </div>
  );
}
