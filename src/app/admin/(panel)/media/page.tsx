import type { Metadata } from "next";
import Link from "next/link";
import { formatBytes, listMedia } from "@/media/service";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { MediaCard } from "./media-card";
import { Uploader } from "./uploader";

export const metadata: Metadata = { title: "Media" };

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
    <div className="space-y-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-[-0.02em]">Media</h1>
        <p className="text-muted mt-1">
          {total} gambar. Isi teks alternatif supaya gambar mudah dipahami
          pembaca layar dan Google.
        </p>
      </div>

      <Uploader />

      {items.length === 0 ? (
        <p className="text-muted">Belum ada gambar.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
      )}

      {pages > 1 ? (
        <nav
          aria-label="Halaman"
          className="flex items-center gap-4 text-[14px]"
        >
          {page > 1 ? (
            <Link
              href={`/admin/media?halaman=${page - 1}`}
              className="font-medium hover:underline"
            >
              ← Sebelumnya
            </Link>
          ) : null}
          <span className="text-muted">
            Halaman {page} dari {pages}
          </span>
          {page < pages ? (
            <Link
              href={`/admin/media?halaman=${page + 1}`}
              className="font-medium hover:underline"
            >
              Berikutnya →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
