import type { Metadata } from "next";
import { Pager } from "@/components/admin/list";
import { PageTitle } from "@/components/admin/page-title";
import { countAuditLog, listAuditLog } from "@/auth/users";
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
  "user.renamed": "Ganti nama",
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
  "project.updated": "Terbitkan portofolio",
  "project.deleted": "Hapus portofolio",
  "project.restored": "Kembalikan portofolio",
  "project.unpublished": "Turunkan portofolio",
  "project.reordered": "Ubah urutan portofolio",
  "project.on_home": "Pilih portofolio di beranda",
  "article.created": "Tulis artikel",
  "article.updated": "Terbitkan artikel",
  "article.deleted": "Hapus artikel",
  "article.restored": "Kembalikan artikel",
  "article.unpublished": "Turunkan artikel",
  "page.updated": "Ubah halaman",
  "faq.created": "Tambah FAQ",
  "faq.updated": "Ubah FAQ",
  "faq.deleted": "Hapus FAQ",
};

const PER_PAGE = 50;

export default async function AuditLogPage({
  searchParams,
}: PageProps<"/admin/log">) {
  await requireAdminRole();
  const { halaman } = await searchParams;
  const db = getDb();
  const total = await countAuditLog(db);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(halaman)) || 1));
  const entries = await listAuditLog(db, PER_PAGE, (page - 1) * PER_PAGE);
  const format = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Jakarta",
  });
  return (
    <div className="space-y-8">
      <PageTitle
        title="Log aktivitas"
        back={{ href: "/admin/lainnya", label: "Lainnya" }}
        description="Riwayat perubahan dan login. Tidak bisa diubah atau dihapus."
      />
      <div className="border-line overflow-x-auto border-t">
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
      <Pager
        path="/admin/log"
        list={{ total, page, pages }}
        perPage={PER_PAGE}
      />
    </div>
  );
}
