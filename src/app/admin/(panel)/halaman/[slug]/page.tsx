import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/page-title";
import { wideClass } from "@/components/admin/split-view-layout";
import { Alert } from "@/components/admin/ui";
import {
  LEGAL_PAGES,
  currentVersion,
  isLegalSlug,
  listVersions,
} from "@/content/pages";
import { requireAdminRole } from "@/server/auth/session";
import { getDb } from "@/server/db";
import type { Doc } from "@/content/doc";
import { PageForm } from "../page-form";

export const metadata: Metadata = { title: "Edit halaman" };

const dateTime = (date: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(date);

export default async function EditPagePage({
  params,
  searchParams,
}: PageProps<"/admin/halaman/[slug]">) {
  await requireAdminRole();
  const { slug } = await params;
  const { tersimpan } = await searchParams;
  if (!isLegalSlug(slug)) notFound();
  const db = getDb();
  const [current, versions] = await Promise.all([
    currentVersion(db, slug),
    listVersions(db, slug),
  ]);

  return (
    <div className={`space-y-12 ${wideClass}`}>
      <div className="space-y-6">
        <PageTitle
          title={LEGAL_PAGES[slug].title}
          back={{ href: "/admin/halaman", label: "Halaman legal" }}
        />
        {tersimpan ? (
          <Alert tone="success">
            Versi baru tersimpan dan sudah tampil di website.
          </Alert>
        ) : null}
        <PageForm
          slug={slug}
          title={LEGAL_PAGES[slug].title}
          content={current?.content ?? (LEGAL_PAGES[slug].seed.doc as Doc)}
        />
      </div>
      <aside>
        <h2 className="text-[17px] font-bold">Riwayat versi</h2>
        <ol className="mt-4 grid gap-3 text-[14px] sm:grid-cols-2 lg:grid-cols-4">
          {versions.map((version, index) => (
            <li
              key={version.id}
              className="border-line rounded-xl border bg-white p-3.5"
            >
              <p className="font-semibold">
                {dateTime(version.created_at)}
                {index === 0 ? (
                  <span className="text-brand"> · berlaku</span>
                ) : null}
              </p>
              <p className="text-muted mt-0.5">{version.note || "–"}</p>
              <p className="text-muted mt-0.5 text-[13px]">
                {version.author_name ?? "Sistem"}
              </p>
              <Link
                href={`/admin/halaman/${slug}/versi/${version.id}`}
                className="text-brand mt-1.5 inline-block font-medium hover:underline"
              >
                Lihat isi
              </Link>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
