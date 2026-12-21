import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/page-title";
import { listAuditLog } from "@/auth/users";
import { requireAdminRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Log aktivitas" };

const LABELS: Record<string, string> = {
  login: "Login",
  "login.failed": "Password salah",
  "login.2fa_failed": "Kode 2FA salah",
  "login.recovery_code": "Login dengan kode cadangan",
  logout: "Keluar",
  "2fa.enabled": "Aktifkan 2FA",
  "2fa.recovery_regenerated": "Buat ulang kode cadangan",
  "2fa.reset_by_server": "Reset 2FA (server)",
  "password.changed": "Ganti password",
  "password.change_failed": "Gagal ganti password",
  "password.reset_by_server": "Reset password (server)",
  "sessions.revoked": "Keluarkan perangkat lain",
  "user.created": "Buat akun",
  "user.role_changed": "Ubah peran",
  "user.disabled": "Nonaktifkan akun",
  "user.enabled": "Aktifkan akun",
  "user.password_reset": "Reset password",
  "user.2fa_reset": "Reset 2FA",
  "user.disabled_by_server": "Nonaktifkan akun (server)",
  "user.enabled_by_server": "Aktifkan akun (server)",
  "media.uploaded": "Unggah gambar",
  "media.alt_updated": "Ubah teks alternatif",
  "media.deleted": "Hapus gambar",
  "project.created": "Tambah portofolio",
  "project.updated": "Ubah portofolio",
  "project.deleted": "Hapus portofolio",
  "article.created": "Tulis artikel",
  "article.updated": "Ubah artikel",
  "article.deleted": "Hapus artikel",
  "page.updated": "Ubah halaman",
  "faq.created": "Tambah FAQ",
  "faq.updated": "Ubah FAQ",
  "faq.deleted": "Hapus FAQ",
};

export default async function AuditLogPage() {
  await requireAdminRole();
  const entries = await listAuditLog(getDb(), 300);
  const format = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Jakarta",
  });
  return (
    <div className="space-y-8">
      <PageTitle
        title="Log aktivitas"
        description="300 aktivitas terakhir. Log tidak bisa diubah atau dihapus dari website."
      />
      <div className="border-line overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-left text-[13px]">
          <thead className="text-muted border-line border-b">
            <tr>
              <th className="px-4 py-3 font-semibold">Waktu (WIB)</th>
              <th className="px-4 py-3 font-semibold">Siapa</th>
              <th className="px-4 py-3 font-semibold">Aktivitas</th>
              <th className="px-4 py-3 font-semibold">Objek</th>
              <th className="px-4 py-3 font-semibold">IP</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-line border-b last:border-0">
                <td className="px-4 py-2.5 whitespace-nowrap">
                  {format.format(entry.createdAt)}
                </td>
                <td className="px-4 py-2.5">{entry.userName ?? "Sistem"}</td>
                <td className="px-4 py-2.5">
                  {LABELS[entry.action] ?? entry.action}
                </td>
                <td
                  className="text-muted max-w-[280px] truncate px-4 py-2.5"
                  title={entry.target ?? ""}
                >
                  {entry.target ?? "–"}
                </td>
                <td className="text-muted px-4 py-2.5">{entry.ip ?? "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
