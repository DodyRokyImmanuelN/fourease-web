import Link from "next/link";
import { Logo } from "@/components/logo";
import { requireSession } from "@/server/auth/session";
import { logoutAction } from "./actions";

const menu = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/akun", label: "Akun saya" },
];

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const { user } = await requireSession();
  return (
    <div className="min-h-screen">
      <header className="border-line border-b bg-white">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2.5">
              <Logo className="h-6 w-auto" decorative />
              <span className="bg-sage text-brand-dark rounded-md px-2 py-0.5 text-[12px] font-semibold">
                Admin
              </span>
            </Link>
            <nav aria-label="Menu admin" className="hidden sm:block">
              <ul className="flex gap-5 text-[14px] font-medium">
                {menu.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="hover:text-brand">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-[14px]">
            <span className="text-muted hidden md:inline">{user.name}</span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="border-line hover:bg-sage rounded-lg border px-3 py-1.5 font-medium"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
        <nav
          aria-label="Menu admin (HP)"
          className="border-line border-t sm:hidden"
        >
          <ul className="mx-auto flex max-w-[1100px] gap-5 px-5 py-2.5 text-[14px] font-medium">
            {menu.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto max-w-[1100px] px-5 py-10">{children}</main>
    </div>
  );
}
