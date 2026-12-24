import Link from "next/link";
import type { AdminList } from "@/content/drafts";
import { SearchBox } from "./search-box";

export type ListParams = {
  status?: "terbit" | "draf";
  query?: string;
  page: number;
};

export function readListParams(
  raw: Record<string, string | string[] | undefined>,
): ListParams {
  const one = (key: string) => {
    const value = raw[key];
    return typeof value === "string" ? value : undefined;
  };
  const status = one("status");
  return {
    status: status === "terbit" || status === "draf" ? status : undefined,
    query: one("cari")?.slice(0, 100) || undefined,
    page: Number(one("halaman")) || 1,
  };
}

function href(path: string, params: Partial<ListParams>) {
  const search = new URLSearchParams();
  if (params.status) search.set("status", params.status);
  if (params.query) search.set("cari", params.query);
  if (params.page && params.page > 1)
    search.set("halaman", String(params.page));
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}

export function ListTools({
  path,
  params,
}: {
  path: string;
  params: ListParams;
}) {
  return (
    <div className="list-tools">
      <nav className="segments" aria-label="Saring status">
        {(
          [
            [undefined, "Semua"],
            ["terbit", "Terbit"],
            ["draf", "Draf"],
          ] as const
        ).map(([status, label]) => (
          <Link
            key={label}
            href={href(path, { status, query: params.query })}
            aria-current={params.status === status ? "true" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <SearchBox path={path} query={params.query} status={params.status} />
    </div>
  );
}

/** Nomor halaman yang ditampilkan: awal, akhir, dan di sekitar yang dibuka. */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => pages <= 5 || n === 1 || n === pages || Math.abs(n - page) <= 1,
  );
  return shown.flatMap((n, i) =>
    i > 0 && n - shown[i - 1]! > 1 ? [null, n] : [n],
  );
}

export function Pager({
  path,
  params = {},
  list,
  perPage,
}: {
  path: string;
  params?: Partial<ListParams>;
  list: Pick<AdminList, "total" | "page" | "pages">;
  perPage: number;
}) {
  const { page, pages, total } = list;
  if (pages < 2) return null;
  const first = (page - 1) * perPage + 1;
  const to = (n: number) => href(path, { ...params, page: n });
  return (
    <nav className="pager" aria-label="Pagination">
      <span>
        {first}–{Math.min(total, first + perPage - 1)} dari {total}
      </span>
      <div>
        {page > 1 ? <Link href={to(page - 1)}>Sebelumnya</Link> : null}
        {pageNumbers(page, pages).map((n, index) =>
          n === null ? (
            <span key={`jeda-${index}`}>…</span>
          ) : (
            <Link
              key={n}
              href={to(n)}
              aria-label={`Halaman ${n}`}
              aria-current={n === page ? "page" : undefined}
            >
              {n}
            </Link>
          ),
        )}
        {page < pages ? <Link href={to(page + 1)}>Berikutnya</Link> : null}
      </div>
    </nav>
  );
}
