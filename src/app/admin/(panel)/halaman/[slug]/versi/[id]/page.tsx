import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageTitle } from "@/components/admin/page-title";
import { RichContent } from "@/components/rich-content";
import { LEGAL_PAGES, getVersion, isLegalSlug } from "@/content/pages";
import { requireAdminRole } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { restoreVersionAction } from "../../../actions";

export const metadata: Metadata = { title: "Versi halaman" };

export default async function VersionPage({
  params,
}: PageProps<"/admin/halaman/[slug]/versi/[id]">) {
  await requireAdminRole();
  const { slug, id } = await params;
  if (!isLegalSlug(slug)) notFound();
  const version = await getVersion(getDb(), slug, id);
  if (!version) notFound();
  const date = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(version.createdAt);

  return (
    <div className="max-w-[820px] space-y-6">
      <PageTitle
        title={`${LEGAL_PAGES[slug].title}: versi ${date}`}
        back={{ href: `/admin/halaman/${slug}`, label: "Kembali ke editor" }}
        description={`${version.note || "Tanpa catatan"} · ${version.authorName ?? "Sistem"}`}
      />
      <form action={restoreVersionAction}>
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="id" value={version.id} />
        <ConfirmButton message="Pulihkan isi versi ini? Isi sekarang tetap tersimpan di riwayat.">
          Pulihkan versi ini
        </ConfirmButton>
      </form>
      <div className="border-line rounded-2xl border bg-white p-7">
        <RichContent doc={version.content} variant="legal" />
      </div>
    </div>
  );
}
