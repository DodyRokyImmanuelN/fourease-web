"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

const MENU = [
  { href: "/admin", label: "Beranda", icon: "home" },
  { href: "/admin/artikel", label: "Artikel", icon: "article" },
  { href: "/admin/portofolio", label: "Portofolio", icon: "screen" },
  { href: "/admin/lainnya", label: "Lainnya", icon: "menu" },
] as const;

export function AdminNav({ className }: { className: string }) {
  const path = usePathname();
  const active =
    path === "/admin"
      ? "/admin"
      : (MENU.slice(1, 3).find((item) => path.startsWith(item.href))?.href ??
        "/admin/lainnya");
  return (
    <nav aria-label="Menu admin" className={className}>
      {MENU.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active === item.href ? "page" : undefined}
        >
          <Icon name={item.icon} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
