import Link from "next/link";

/** Potong daftar menjadi halaman. Nomor yang tidak ada dibawa ke yang terdekat. */
export function paginate<T>(all: T[], raw: unknown, perPage: number) {
  const pages = Math.max(1, Math.ceil(all.length / perPage));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(raw)) || 1));
  return {
    page,
    pages,
    items: all.slice((page - 1) * perPage, page * perPage),
  };
}

export function Pagination({
  page,
  pages,
  href,
}: {
  page: number;
  pages: number;
  href: (page: number) => string;
}) {
  if (pages < 2) return null;
  const link =
    "font-semibold hover:underline inline-flex min-h-11 items-center";
  return (
    <nav
      aria-label="Halaman"
      className="mt-14 flex items-center gap-5 text-[15px]"
    >
      {page > 1 ? (
        <Link href={href(page - 1)} className={link}>
          ← Sebelumnya
        </Link>
      ) : null}
      <span className="text-muted">
        Halaman {page} dari {pages}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className={link}>
          Berikutnya →
        </Link>
      ) : null}
    </nav>
  );
}
