import type { Metadata } from "next";
import { remainingRecoveryCodes } from "@/auth/service";
import { Alert } from "@/components/admin/ui";
import { PageTitle } from "@/components/admin/page-title";
import { requireSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { RecoveryCodes } from "./recovery-codes";

export const metadata: Metadata = { title: "Kode cadangan" };

export default async function RecoveryCodesPage({
  searchParams,
}: PageProps<"/admin/kode-cadangan">) {
  const { user } = await requireSession({ allowPasswordChange: true });
  const { baru } = await searchParams;
  const left = await remainingRecoveryCodes(getDb(), user.id);
  return (
    <div className="max-w-[640px] space-y-6">
      {baru ? (
        <Alert tone="success">
          2FA aktif. Langkah terakhir: buat kode cadangan.
        </Alert>
      ) : null}
      <div>
        <PageTitle
          title="Kode cadangan"
          back={
            baru || user.mustChangePassword
              ? undefined
              : { href: "/admin/lainnya", label: "Lainnya" }
          }
        />
        <p className="text-muted mt-2">
          Kode cadangan dipakai untuk login kalau HP hilang atau aplikasi
          authenticator terhapus. Ada 10 kode, masing-masing hanya bisa dipakai
          sekali. Kode hanya ditampilkan satu kali, jadi simpan baik-baik.
        </p>
        <p className="mt-3 text-[15px]">
          Sisa kode yang belum dipakai: <strong>{left}</strong>
        </p>
      </div>
      <RecoveryCodes hasCodes={left > 0} />
    </div>
  );
}
