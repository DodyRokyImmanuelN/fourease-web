import Link from "next/link";
import { AdminNav } from "@/components/admin/nav";
import { PanelFrame } from "@/components/admin/panel-frame";
import { Toaster } from "@/components/admin/toast";
import { Logo } from "@/components/logo";
import { requireSession } from "@/server/auth/session";
import { logoutAction } from "./actions";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  // Halaman Akun saya tetap bisa dibuka walau password sementara belum diganti.
  const { user } = await requireSession({ allowPasswordChange: true });
  const locked = user.mustChangePassword;
  return (
    <PanelFrame>
      <header className="panel-top">
        <div>
          <Link href="/admin" aria-label="Fourease, ke beranda admin">
            <Logo className="h-6 w-auto" decorative />
          </Link>
          {locked ? null : <AdminNav className="panel-nav" />}
          <span className="panel-user">
            {locked ? (
              <form action={logoutAction}>
                <button className="link">Keluar</button>
              </form>
            ) : (
              <Link href="/admin/akun">{user.name}</Link>
            )}
            {/* Halaman publik dimuat penuh supaya tidak membawa gaya admin. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="button secondary">
              Kembali ke website
            </a>
          </span>
        </div>
      </header>
      <main>{children}</main>
      {locked ? null : <AdminNav className="panel-tabs" />}
      <Toaster />
    </PanelFrame>
  );
}
