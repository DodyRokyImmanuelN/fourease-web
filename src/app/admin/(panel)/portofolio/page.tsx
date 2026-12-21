import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, StatusBadge } from "@/components/admin/page-title";
import { listProjectsAdmin } from "@/content/projects";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Portofolio" };

export default async function ProjectsAdminPage() {
  await requireSession();
  const projects = await listProjectsAdmin(getDb());
  return (
    <div className="space-y-8">
      <PageTitle
        title="Portofolio"
        description="Proyek berstatus Terbit tampil di fourease.my.id/portofolio. Yang ditandai unggulan juga tampil di beranda."
        action={
          <Link
            href="/admin/portofolio/baru"
            className="bg-brand hover:bg-brand-dark rounded-lg px-5 py-3 font-semibold text-white"
          >
            + Tambah proyek
          </Link>
        }
      />
      {projects.length === 0 ? (
        <div className="border-line rounded-2xl border bg-white p-6 text-[15px]">
          <p className="font-semibold">Belum ada proyek di database.</p>
          <p className="text-muted mt-1">
            Website sementara menampilkan 2 proyek awal. Pindahkan keduanya ke
            sini dengan perintah server{" "}
            <code className="bg-sage rounded px-1.5">
              node admin.mjs impor-portofolio
            </code>
            , atau tambah proyek baru.
          </p>
        </div>
      ) : (
        <div className="border-line overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full text-left text-[14px]">
            <thead className="text-muted border-line border-b">
              <tr>
                <th className="px-4 py-3 font-semibold">Judul</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Unggulan</th>
                <th className="px-4 py-3 font-semibold">Urutan</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr
                  key={project.id}
                  className="border-line border-b last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/portofolio/${project.id}`}
                      className="hover:text-brand font-semibold"
                    >
                      {project.title}
                    </Link>
                    {project.is_concept ? (
                      <span className="text-muted"> · konsep</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={project.status} />
                  </td>
                  <td className="px-4 py-3">{project.featured ? "Ya" : "–"}</td>
                  <td className="px-4 py-3">{project.sort_order}</td>
                  <td className="px-4 py-3 text-right">
                    {project.status === "published" ? (
                      <a
                        href={`/portofolio/${project.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand font-medium hover:underline"
                      >
                        Lihat ↗
                      </a>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
