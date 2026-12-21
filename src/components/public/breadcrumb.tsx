import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { SITE_URL } from "@/lib/site";

export function Breadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  const all = [{ label: "Beranda", href: "/" }, ...items];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
            ...(item.href ? { item: `${SITE_URL}${item.href}` } : {}),
          })),
        }}
      />
      <nav aria-label="Breadcrumb" className="text-muted text-sm">
        <ol className="flex flex-wrap gap-2">
          {all.map((item, index) => (
            <li key={item.label} className="flex gap-2">
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              {item.href && index < all.length - 1 ? (
                <Link href={item.href} className="hover:text-brand">
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-ink font-semibold">
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export function CtaBox({ title, text }: { title: string; text: string }) {
  return (
    <aside className="bg-brand-dark mt-20 rounded-2xl px-7 py-10 text-white sm:px-10">
      <h2 className="text-[26px] leading-tight font-bold">{title}</h2>
      <p className="mt-2 max-w-[560px] text-white/80">{text}</p>
      <Link
        href="/#kontak"
        className="text-brand-dark mt-6 inline-block rounded-lg bg-white px-6 py-3 font-semibold transition-opacity hover:opacity-90"
      >
        Konsultasi gratis
      </Link>
    </aside>
  );
}
