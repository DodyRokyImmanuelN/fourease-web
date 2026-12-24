import type { Metadata } from "next";
import { ProjectEditor } from "@/components/admin/editor/project-editor";
import { requireSession } from "@/server/auth/session";

export const metadata: Metadata = { title: "Tambah portofolio" };

export default async function NewProjectPage() {
  await requireSession();
  // Kunci baru setiap dibuka, supaya isian sebelumnya tidak terbawa.
  return (
    <ProjectEditor
      key={crypto.randomUUID()}
      project={null}
      cover={null}
      gallery={[]}
    />
  );
}
