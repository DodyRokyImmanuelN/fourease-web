import type { Metadata } from "next";
import Link from "next/link";
import { remainingRecoveryCodes } from "@/auth/service";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { user } = await requireSession();
  const db = getDb();
  const codesLeft = await remainingRecoveryCodes(db, user.id);
  const count = async (
    table: "projects" | "articles" | "media" | "faqs",
    published?: boolean,
  ) => {
    let query = db
      .selectFrom(table)
      .select((eb) => eb.fn.countAll<string>().as("n"));
    if (
      published !== undefined &&
      (table === "projects" || table === "articles")
    )
      query = query.where("status", "=", published ? "published" : "draft");
    return Number((await query.executeTakeFirstOrThrow()).n);
  };
  const stats = [
    {
      href: "/admin/portofolio",
      label: "Portofolio terbit",
      value: await count("projects", true),
      extra: `${await count("projects", false)} draf`,
    },
    {
      href: "/admin/artikel",
      label: "Artikel terbit",
      value: await count("articles", true),
      extra: `${await count("articles", false)} draf`,
    },
    {
      href: "/admin/faq",
      label: "FAQ",
      value: await count("faqs"),
      extra: "pertanyaan",
    },
    {
      href: "/admin/media",
      label: "Gambar",
      value: await count("media"),
      extra: "di Media",
    },
  ];
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[30px] font-bold tracking-[-0.02em]">
          Halo, {user.name}
        </h1>
        <p className="text-muted mt-1">
          Masuk sebagai {user.role === "admin" ? "Admin" : "Editor"} ·{" "}
          {user.email}
        </p>
      </div>

      {codesLeft < 3 ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-5">
          <p className="font-semibold text-amber-900">
            {codesLeft === 0
              ? "Kamu belum punya kode cadangan."
              : `Kode cadangan tinggal ${codesLeft}.`}
          </p>
          <p className="mt-1 text-[14px] text-amber-900">
            Tanpa kode cadangan, kamu tidak bisa login kalau HP hilang.{" "}
            <Link
              href="/admin/kode-cadangan"
              className="font-semibold underline"
            >
              Buat kode cadangan sekarang
            </Link>
          </p>
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="border-line hover:border-brand rounded-xl border bg-white p-5 transition-colors"
          >
            <p className="text-muted text-[14px]">{stat.label}</p>
            <p className="mt-1 text-[32px] font-bold">{stat.value}</p>
            <p className="text-muted text-[13px]">{stat.extra}</p>
          </Link>
        ))}
      </section>

      <section className="flex flex-wrap gap-3">
        <Link
          href="/admin/portofolio/baru"
          className="bg-brand hover:bg-brand-dark rounded-lg px-5 py-3 font-semibold text-white"
        >
          + Tambah portofolio
        </Link>
        <Link
          href="/admin/artikel/baru"
          className="border-line hover:bg-sage rounded-lg border bg-white px-5 py-3 font-semibold"
        >
          + Tulis artikel
        </Link>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="border-line hover:bg-sage rounded-lg border bg-white px-5 py-3 font-semibold"
        >
          Buka website ↗
        </a>
      </section>
    </div>
  );
}
