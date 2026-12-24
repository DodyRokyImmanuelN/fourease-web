import type { Metadata } from "next";
import { Pager } from "@/components/admin/list";
import { PageTitle } from "@/components/admin/page-title";
import { formatBytes, listMedia } from "@/media/service";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { MediaCard } from "./media-card";
import { Uploader } from "./uploader";

export const metadata: Metadata = { title: "Gambar" };

const PER_PAGE = 24;

export default async function MediaPage({
  searchParams,
}: PageProps<"/admin/media">) {
  await requireSession();
  const { halaman } = await searchParams;
  const page = Math.max(1, Number(halaman) || 1);
  const { items, total } = await listMedia(getDb(), {
    limit: PER_PAGE,
    offset: (page - 1) * PER_PAGE,
  });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <>
      <PageTitle
        title="Gambar"
        back={{ href: "/admin/lainnya", label: "Lainnya" }}
        description="Keterangan gambar membantu Google dan pembaca layar."
      />
      <Uploader />
      {items.length === 0 ? <p className="empty">Belum ada gambar.</p> : null}
      <ul className="media-grid">
        {items.map((item) => (
          <MediaCard
            key={item.id}
            item={{
              id: item.id,
              url: item.url,
              originalName: item.originalName,
              alt: item.alt,
              dimensions: `${item.width}×${item.height}`,
              size: formatBytes(item.sizeBytes),
            }}
          />
        ))}
      </ul>
      <Pager
        path="/admin/media"
        list={{ total, pages, page: Math.min(page, pages) }}
        perPage={PER_PAGE}
      />
    </>
  );
}
