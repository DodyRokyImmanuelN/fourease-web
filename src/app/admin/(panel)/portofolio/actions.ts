"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ContentInputError } from "@/content/common";
import { deleteProject, saveProject } from "@/content/projects";
import { TAGS } from "@/server/public-content";
import { requestInfo, requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export type ProjectFormState = { error?: string };

function text(formData: FormData, name: string, max = 5000): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
}

export async function saveProjectAction(
  _prev: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const session = await requireSession();
  const id = text(formData, "id") || undefined;
  let savedId: string;
  try {
    savedId = await saveProject(getDb(), {
      id,
      userId: session.user.id,
      ip: (await requestInfo()).ip,
      data: {
        title: text(formData, "title"),
        slug: text(formData, "slug"),
        summary: text(formData, "summary"),
        category: text(formData, "category"),
        industry: text(formData, "industry"),
        projectType: text(formData, "projectType"),
        year: text(formData, "year"),
        isConcept: formData.get("isConcept") === "on",
        challenge: text(formData, "challenge"),
        solution: text(formData, "solution"),
        features: text(formData, "features"),
        coverMediaId: text(formData, "coverMediaId"),
        galleryIds: text(formData, "galleryIds").split(",").filter(Boolean),
        featured: formData.get("featured") === "on",
        sortOrder: text(formData, "sortOrder"),
        status: text(formData, "status"),
      },
    });
  } catch (error) {
    if (error instanceof ContentInputError) return { error: error.message };
    throw error;
  }
  updateTag(TAGS.projects);
  redirect(`/admin/portofolio/${savedId}?tersimpan=1`);
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  await deleteProject(getDb(), {
    id: text(formData, "id"),
    userId: session.user.id,
    ip: (await requestInfo()).ip,
  });
  updateTag(TAGS.projects);
  redirect("/admin/portofolio");
}
