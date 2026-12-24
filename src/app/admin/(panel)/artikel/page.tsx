import type { Metadata } from "next";
import Link from "next/link";
import { ContentRow } from "@/components/admin/content-row";
import { ListTools, Pager, readListParams } from "@/components/admin/list";
import { listArticlesAdmin } from "@/content/articles";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Artikel" };

export default async function ArticlesAdminPage({
  searchParams,
}: PageProps<"/admin/artikel">) {
  await requireSession();
  const params = readListParams(await searchParams);
  const list = await listArticlesAdmin(getDb(), { ...params, perPage: 10 });
  return (
    <>
      <div className="head">
        <h1>Artikel</h1>
        <Link href="/admin/artikel/baru" className="button">
          Tulis artikel
        </Link>
      </div>
      <ListTools path="/admin/artikel" params={params} />
      {list.items.map((item) => (
        <ContentRow key={item.id} kind="artikel" item={item} />
      ))}
      {list.total === 0 ? (
        <p className="empty">
          {params.query || params.status
            ? "Tidak ada artikel yang cocok."
            : "Belum ada artikel."}
        </p>
      ) : null}
      <Pager path="/admin/artikel" params={params} list={list} perPage={10} />
    </>
  );
}
