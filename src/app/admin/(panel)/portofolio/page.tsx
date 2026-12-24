import type { Metadata } from "next";
import Link from "next/link";
import { ContentRow } from "@/components/admin/content-row";
import { HomeButton } from "@/components/admin/home-button";
import { ListTools, Pager, readListParams } from "@/components/admin/list";
import { OrderButton } from "@/components/admin/order-button";
import { listProjectsAdmin } from "@/content/projects";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Portofolio" };

export default async function ProjectsAdminPage({
  searchParams,
}: PageProps<"/admin/portofolio">) {
  await requireSession();
  const params = readListParams(await searchParams);
  const list = await listProjectsAdmin(getDb(), { ...params, perPage: 10 });
  return (
    <>
      <div className="head">
        <h1>Portofolio</h1>
        <div className="actions">
          <OrderButton />
          <Link href="/admin/portofolio/baru" className="button">
            Tambah portofolio
          </Link>
        </div>
      </div>
      <ListTools path="/admin/portofolio" params={params} />
      {list.items.map((item) => (
        <ContentRow key={item.id} kind="portofolio" item={item}>
          {item.live ? <HomeButton id={item.id} active={item.onHome} /> : null}
        </ContentRow>
      ))}
      {list.total === 0 ? (
        <p className="empty">
          {params.query || params.status
            ? "Tidak ada proyek yang cocok."
            : "Belum ada proyek."}
        </p>
      ) : null}
      <Pager
        path="/admin/portofolio"
        params={params}
        list={list}
        perPage={10}
      />
    </>
  );
}
