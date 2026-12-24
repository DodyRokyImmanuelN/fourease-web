import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle, StatusBadge } from "@/components/admin/page-title";
import { Alert } from "@/components/admin/ui";
import { getProjectAdmin } from "@/content/projects";
import { getMedia } from "@/media/service";
import { wideClass } from "@/components/admin/split-view-layout";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { deleteProjectAction } from "../actions";
import { ProjectForm } from "../project-form";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata: Metadata = { title: "Edit proyek" };

export default async function EditProjectPage({
  params,
  searchParams,
}: PageProps<"/admin/portofolio/[id]">) {
  await requireSession();
  const { id } = await params;
  const { tersimpan } = await searchParams;
  const db = getDb();
  const project = await getProjectAdmin(db, id);
  if (!project) notFound();
  const toThumb = async (mediaId: string | null) => {
    if (!mediaId) return null;
    const media = await getMedia(db, mediaId);
    return media ? { id: media.id, url: media.url, alt: media.alt } : null;
  };
  const cover = await toThumb(project.coverMediaId);
  const gallery = (await Promise.all(project.galleryIds.map(toThumb))).filter(
    (item): item is NonNullable<typeof item> => item !== null,
  );

  return (
    <div className={`space-y-8 ${wideClass}`}>
      <PageTitle
        title={project.title}
        back={{ href: "/admin/portofolio", label: "Portofolio" }}
        description={
          <span className="flex items-center gap-2">
            <StatusBadge status={project.status} />
            {project.status === "published" ? (
              <a
                href={`/portofolio/${project.slug}`}
                target="_blank"
                rel="noreferrer"
                className="text-brand font-medium hover:underline"
              >
                Lihat di website ↗
              </a>
            ) : null}
          </span>
        }
      />
      {tersimpan ? <Alert tone="success">Tersimpan.</Alert> : null}
      <ProjectForm project={project} cover={cover} gallery={gallery} />
      <form action={deleteProjectAction} className="border-line border-t pt-8">
        <input type="hidden" name="id" value={project.id} />
        <ConfirmButton
          message={`Hapus proyek "${project.title}"? Tidak bisa dibatalkan.`}
        >
          Hapus proyek
        </ConfirmButton>
      </form>
    </div>
  );
}
