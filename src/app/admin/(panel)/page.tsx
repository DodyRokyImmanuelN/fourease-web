import type { Metadata } from "next";
import Link from "next/link";
import { ContentRow } from "@/components/admin/content-row";
import { remainingRecoveryCodes } from "@/auth/service";
import { listArticlesAdmin } from "@/content/articles";
import { listProjectsAdmin } from "@/content/projects";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Beranda" };

const SHOWN = 5;

export default async function DashboardPage() {
  const { user } = await requireSession();
  const db = getDb();
  const load = async (status: "terbit" | "draf") => {
    const options = { status, page: 1, perPage: SHOWN };
    const [articles, projects] = await Promise.all([
      listArticlesAdmin(db, options),
      listProjectsAdmin(db, options),
    ]);
    const date = (item: { updatedAt: Date; publishedAt: Date | null }) =>
      (status === "draf"
        ? item.updatedAt
        : (item.publishedAt ?? item.updatedAt)
      ).getTime();
    return {
      total: articles.total + projects.total,
      items: [
        ...articles.items.map((item) => ({
          ...item,
          kind: "artikel" as const,
        })),
        ...projects.items.map((item) => ({
          ...item,
          kind: "portofolio" as const,
        })),
      ]
        .sort((a, b) => date(b) - date(a))
        .slice(0, SHOWN),
    };
  };
  const [codesLeft, drafts, live] = await Promise.all([
    remainingRecoveryCodes(db, user.id),
    load("draf"),
    load("terbit"),
  ]);

  return (
    <>
      <h1>Halo, {user.name}</h1>
      <p className="muted">Kelola isi website Fourease.</p>
      {codesLeft < 3 ? (
        <p className="notice">
          {codesLeft === 0
            ? "Kode cadangan belum dibuat. "
            : `Kode cadangan tinggal ${codesLeft}. `}
          Tanpa kode ini, akun tidak bisa dibuka kalau HP hilang.{" "}
          <Link href="/admin/kode-cadangan">Buat kode cadangan</Link>
        </p>
      ) : null}

      <div className="make">
        <Link href="/admin/artikel/baru">
          <b>Tulis artikel</b>
          <span>Buat artikel baru</span>
          <i className="paper" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/beranda/barista.webp" alt="" />
            <u />
            <u />
            <u />
            <u />
          </i>
        </Link>
        <Link href="/admin/portofolio/baru">
          <b>Tambah portofolio</b>
          <span>Tambahkan proyek baru</span>
          <i className="laptop" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/beranda/erp.webp" alt="" />
          </i>
        </Link>
      </div>

      {(
        [
          ["Draf", "draf", drafts, "Tidak ada draf."],
          ["Terbit terakhir", "terbit", live, "Belum ada yang terbit."],
        ] as const
      ).map(([title, status, list, empty]) => (
        <section key={status} className="group-list">
          <div className="group-head">
            <h2>{title}</h2>
            {list.total > SHOWN ? (
              <p>
                <Link href={`/admin/artikel?status=${status}`}>
                  Semua artikel
                </Link>
                <Link href={`/admin/portofolio?status=${status}`}>
                  Semua portofolio
                </Link>
              </p>
            ) : null}
          </div>
          {list.items.map((item) => (
            <ContentRow key={item.id} kind={item.kind} item={item} showKind />
          ))}
          {list.items.length === 0 ? <p className="empty">{empty}</p> : null}
        </section>
      ))}
    </>
  );
}
