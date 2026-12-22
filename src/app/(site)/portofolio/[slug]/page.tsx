import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumb, CtaBox } from "@/components/public/breadcrumb";
import {
  CATEGORY_LABEL,
  projectFacts,
} from "@/components/public/project-facts";
import { getProject } from "@/server/public-content";
import { ProjectDetailSkeleton } from "@/components/skeletons";

export async function generateMetadata({
  params,
}: PageProps<"/portofolio/[slug]">): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Portofolio tidak ditemukan" };
  const path = `/portofolio/${project.slug}`;
  return {
    title: `${project.title} | Portofolio`,
    description: project.summary,
    alternates: { canonical: path },
    openGraph: {
      url: path,
      title: project.title,
      description: project.summary,
      ...(project.cover ? { images: [{ url: project.cover.url }] } : {}),
    },
  };
}

function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function ProjectPage({
  params,
}: PageProps<"/portofolio/[slug]">) {
  return (
    <main className="px-6 pt-12 pb-24 md:px-8 md:pt-16">
      <Suspense fallback={<ProjectDetailSkeleton />}>
        <ProjectDetail params={params} />
      </Suspense>
    </main>
  );
}

async function ProjectDetail({
  params,
}: {
  params: PageProps<"/portofolio/[slug]">["params"];
}) {
  await connection();
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const facts = [
    { label: "Kategori", value: CATEGORY_LABEL[project.category] },
    ...projectFacts(project),
  ];

  return (
    <article className="content-in mx-auto max-w-[1000px]">
      <Breadcrumb
        items={[
          { label: "Portofolio", href: "/portofolio" },
          { label: project.title },
        ]}
      />
      {project.isConcept ? (
        <p className="bg-sand text-muted mt-9 inline-block rounded-md px-2.5 py-1 text-[13px] font-semibold">
          Proyek konsep: dibuat untuk menunjukkan kemampuan, bukan proyek klien.
        </p>
      ) : null}
      <h1 className="mt-6 text-[clamp(34px,3.8vw,50px)] leading-[1.1] font-bold tracking-[-0.03em]">
        {project.title}
      </h1>
      <p className="text-muted mt-4 max-w-[720px] text-[18px]">
        {project.summary}
      </p>
      <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-3 text-[15px]">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-muted text-[13px]">{fact.label}</dt>
            <dd className="mt-0.5 font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {project.cover ? (
        <div className="border-line mt-10 overflow-hidden rounded-2xl border shadow-[0_20px_48px_rgba(28,61,18,0.10)]">
          <Image
            src={project.cover.url}
            alt={project.cover.alt}
            width={project.cover.width}
            height={project.cover.height}
            sizes="(min-width: 1060px) 1000px, 100vw"
            priority
            className="h-auto w-full"
          />
        </div>
      ) : null}

      <div className="mx-auto mt-14 max-w-[760px] space-y-12 leading-relaxed">
        {project.challenge ? (
          <section>
            <h2 className="text-[26px] font-bold tracking-[-0.02em]">
              Tantangan
            </h2>
            {paragraphs(project.challenge).map((p) => (
              <p key={p} className="text-muted mt-4 whitespace-pre-line">
                {p}
              </p>
            ))}
          </section>
        ) : null}
        {project.solution ? (
          <section>
            <h2 className="text-[26px] font-bold tracking-[-0.02em]">Solusi</h2>
            {paragraphs(project.solution).map((p) => (
              <p key={p} className="text-muted mt-4 whitespace-pre-line">
                {p}
              </p>
            ))}
          </section>
        ) : null}
        {project.features.length > 0 ? (
          <section>
            <h2 className="text-[26px] font-bold tracking-[-0.02em]">
              Fitur utama
            </h2>
            <ul className="mt-4 space-y-2.5">
              {project.features.map((feature) => (
                <li key={feature} className="flex gap-3">
                  <span aria-hidden="true" className="text-brand font-bold">
                    ✓
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {project.gallery.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-[26px] font-bold tracking-[-0.02em]">Galeri</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {project.gallery.map((image) => (
              <Image
                key={image.url}
                src={image.url}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(min-width: 1060px) 490px, (min-width: 640px) 50vw, 100vw"
                className="border-line h-auto w-full rounded-xl border"
              />
            ))}
          </div>
        </section>
      ) : null}

      <CtaBox
        title="Butuh sistem seperti ini?"
        text="Ceritakan alur kerja usaha Anda. Kami susun solusi yang sesuai, mulai dari analisis kebutuhan sampai sistem siap dipakai."
      />
    </article>
  );
}
