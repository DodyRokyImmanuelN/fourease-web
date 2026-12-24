import Link from "next/link";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";

const links = [
  { href: "/#layanan", label: "Layanan" },
  { href: "/portofolio", label: "Portofolio" },
  { href: "/artikel", label: "Artikel" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-3.5 z-30 mt-3.5 px-4">
      <div className="site-header border-line relative mx-auto flex h-[66px] max-w-[1120px] items-center justify-between gap-6 rounded-[14px] border bg-white/95 pr-3 pl-6">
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
          className="bg-brand hover:bg-brand-dark hidden rounded-xl px-5 py-2.5 font-semibold text-white shadow-[0_3px_0_var(--color-brand-dark)] transition-colors lg:block"
        >
          Konsultasi
        </Link>
        <MobileMenu links={links} />
      </div>
    </header>
  );
}
