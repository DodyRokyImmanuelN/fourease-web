import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/editor/project-editor";
import { getProjectEditor } from "@/content/projects";
import { getMediaThumbs } from "@/media/service";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Edit portofolio" };

export default async function EditProjectPage({
  params,
}: PageProps<"/admin/portofolio/[id]">) {
  await requireSession();
  const { id } = await params;
  const db = getDb();
  const project = await getProjectEditor(db, id);
  if (!project) notFound();
  const [[cover = null], gallery] = await Promise.all([
    getMediaThumbs(db, [project.draft.coverMediaId]),
    getMediaThumbs(db, project.draft.galleryIds),
  ]);
  return (
    <ProjectEditor
      key={`${id}-${project.revision}`}
      project={project}
      cover={cover}
      gallery={gallery}
    />
  );
}
