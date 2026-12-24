import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/page-title";
import { wideClass } from "@/components/admin/split-view-layout";
import { requireSession } from "@/server/auth/session";
import { ProjectForm } from "../project-form";

export const metadata: Metadata = { title: "Tambah proyek" };

export default async function NewProjectPage() {
  await requireSession();
  return (
    <div className={`space-y-8 ${wideClass}`}>
      <PageTitle
        title="Tambah proyek"
        back={{ href: "/admin/portofolio", label: "Portofolio" }}
      />
      <ProjectForm project={null} cover={null} gallery={[]} />
    </div>
  );
}
