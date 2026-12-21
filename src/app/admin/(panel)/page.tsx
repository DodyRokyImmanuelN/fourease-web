import type { Metadata } from "next";
import Link from "next/link";
import { remainingRecoveryCodes } from "@/auth/service";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Dashboard" };

const upcoming = [
  {
    title: "Portofolio",
    text: "Tambah dan atur proyek yang tampil di website.",
  },
  { title: "Artikel", text: "Tulis postingan dengan editor visual." },
  {
    title: "Halaman & FAQ",
    text: "Kebijakan Privasi, Syarat & Ketentuan, dan FAQ.",
  },
  { title: "Media", text: "Unggah dan kelola gambar." },
];

export default async function DashboardPage() {
  const { user } = await requireSession();
  const codesLeft = await remainingRecoveryCodes(getDb(), user.id);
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

      <section>
        <h2 className="text-[18px] font-bold">Segera hadir</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {upcoming.map((item) => (
            <div
              key={item.title}
              className="border-line rounded-xl border bg-white p-5"
            >
              <p className="font-semibold">{item.title}</p>
              <p className="text-muted mt-1 text-[14px]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
