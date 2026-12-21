import Link from "next/link";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";

const links = [
  { href: "/#layanan", label: "Layanan" },
  { href: "/portofolio", label: "Portofolio" },
  { href: "/artikel", label: "Artikel" },
  { href: "/#proses", label: "Proses Kerja" },
  { href: "/#tentang", label: "Tentang" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="site-header border-line sticky top-0 z-20 border-b bg-white">
      <div className="mx-auto flex h-18 max-w-[1200px] items-center justify-between gap-6 px-6 md:px-8">
        <Link href="/">
          <Logo className="h-7 w-auto" />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden lg:block">
          <ul className="flex gap-8 text-[15px] font-medium">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="hover:decoration-brand underline decoration-transparent decoration-2 underline-offset-[7px] transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href="/#kontak"
          className="bg-brand hover:bg-brand-dark hidden rounded-lg px-5 py-3 font-semibold text-white transition-colors lg:block"
        >
          Hubungi Kami
        </Link>
        <MobileMenu links={links} />
      </div>
    </header>
  );
}
