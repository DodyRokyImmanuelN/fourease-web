import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/page-title";
import { LEGAL_PAGES, currentVersion, type LegalSlug } from "@/content/pages";
import { requireAdminRole } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { formatDate } from "@/server/public-content";

export const metadata: Metadata = { title: "Halaman" };

export default async function PagesAdminPage() {
  await requireAdminRole();
  const db = getDb();
  const pages = await Promise.all(
    (Object.keys(LEGAL_PAGES) as LegalSlug[]).map(async (slug) => ({
      slug,
      title: LEGAL_PAGES[slug].title,
      version: await currentVersion(db, slug),
    })),
  );
  return (
    <div className="space-y-8">
      <PageTitle
        title="Halaman"
        description="Setiap penyimpanan menjadi versi baru. Versi lama tetap tersimpan dan tidak bisa diubah, sebagai bukti isi yang berlaku pada tanggal tertentu."
      />
      <ul className="grid gap-4 sm:grid-cols-2">
        {pages.map((page) => (
          <li
            key={page.slug}
            className="border-line rounded-2xl border bg-white p-6"
          >
            <p className="text-[18px] font-bold">{page.title}</p>
            <p className="text-muted mt-1 text-[14px]">
              Terakhir diperbarui{" "}
              {page.version ? formatDate(page.version.createdAt) : "–"}
              {page.version?.authorName
                ? ` oleh ${page.version.authorName}`
                : ""}
            </p>
            <div className="mt-4 flex gap-4 text-[14px]">
              <Link
                href={`/admin/halaman/${page.slug}`}
                className="text-brand font-semibold hover:underline"
              >
                Edit
              </Link>
              <a
                href={`/${page.slug}`}
                target="_blank"
                rel="noreferrer"
                className="font-medium hover:underline"
              >
                Lihat ↗
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
