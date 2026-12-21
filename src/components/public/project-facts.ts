import type { PublicProject } from "@/content/projects";

export function projectFacts(
  project: Pick<PublicProject, "industry" | "projectType" | "year">,
) {
  return [
    project.industry ? { label: "Industri", value: project.industry } : null,
    project.projectType ? { label: "Jenis", value: project.projectType } : null,
    project.year ? { label: "Tahun", value: String(project.year) } : null,
  ].filter((fact): fact is { label: string; value: string } => fact !== null);
}

export const CATEGORY_LABEL: Record<PublicProject["category"], string> = {
  website: "Website",
  aplikasi: "Aplikasi",
  "sistem-internal": "Sistem internal",
};
