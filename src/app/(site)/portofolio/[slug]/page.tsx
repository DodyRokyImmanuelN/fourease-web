import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumb, CtaBox } from "@/components/public/breadcrumb";
import {
  ProjectHeader,
  ProjectStory,
} from "@/components/public/project-detail";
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

  return (
    <article className="content-in mx-auto max-w-[1000px]">
      <Breadcrumb
        items={[
          { label: "Portofolio", href: "/portofolio" },
          { label: project.title },
        ]}
      />
      <ProjectHeader project={project} />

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

      <ProjectStory
        challenge={project.challenge}
        solution={project.solution}
        features={project.features}
      />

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
