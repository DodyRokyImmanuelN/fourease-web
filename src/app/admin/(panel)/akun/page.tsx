import type { Metadata } from "next";
import Link from "next/link";
import { remainingRecoveryCodes } from "@/auth/service";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { ChangePasswordForm, RevokeOthersForm } from "./forms";

export const metadata: Metadata = { title: "Akun saya" };

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-line rounded-2xl border bg-white p-6 sm:p-7">
      <h2 className="text-[18px] font-bold">{title}</h2>
      {description ? (
        <p className="text-muted mt-1 text-[14px]">{description}</p>
      ) : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function AccountPage({
  searchParams,
}: PageProps<"/admin/akun">) {
  const { user } = await requireSession({ allowPasswordChange: true });
  await searchParams;
  const codesLeft = await remainingRecoveryCodes(getDb(), user.id);
  return (
    <div className="max-w-[640px] space-y-6">
      <div>
        <h1 className="text-[28px] font-bold tracking-[-0.02em]">Akun saya</h1>
        <p className="text-muted mt-1">
          {user.name} · {user.email} ·{" "}
          {user.role === "admin" ? "Admin" : "Editor"}
        </p>
      </div>

      {user.mustChangePassword ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900">
          <p className="font-semibold">Ganti password sementara dulu</p>
          <p className="mt-1 text-[14px]">
            Akunmu masih memakai password sementara dari admin. Buat password
            baru di bawah ini supaya bisa memakai menu lainnya.
          </p>
        </div>
      ) : null}

      <Section title="Ganti password">
        <ChangePasswordForm email={user.email} />
      </Section>

      {user.mustChangePassword ? null : (
        <>
          <Section
            title="Kode cadangan 2FA"
            description={`Sisa ${codesLeft} dari 10 kode. Buat ulang kalau sudah sedikit atau kalau kodenya mungkin dilihat orang lain.`}
          >
            <Link
              href="/admin/kode-cadangan"
              className="border-line hover:bg-sage inline-block rounded-lg border bg-white px-5 py-3 font-semibold"
            >
              Kelola kode cadangan
            </Link>
          </Section>

          <Section
            title="Perangkat yang sedang login"
            description="Kalau kamu pernah login di komputer orang lain atau HP hilang, keluarkan semua perangkat selain yang sedang kamu pakai."
          >
            <RevokeOthersForm />
          </Section>
        </>
      )}
    </div>
  );
}
