import Link from "next/link";
import type { ReactNode } from "react";

/** Komponen bersama untuk halaman Kebijakan Privasi dan Syarat & Ketentuan. */

export function LegalPage({
  title,
  lastUpdated,
  intro,
  children,
}: {
  title: string;
  lastUpdated: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="px-6 pt-12 pb-24 md:px-8 md:pt-16">
      <article className="mx-auto max-w-[760px]">
        <nav aria-label="Breadcrumb" className="text-muted mb-9 text-sm">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/" className="hover:text-brand">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink font-semibold">
              {title}
            </li>
          </ol>
        </nav>

        <h1 className="text-[clamp(36px,3.8vw,50px)] leading-[1.1] font-bold tracking-[-0.03em]">
          {title}
        </h1>
        <p className="text-muted mt-3 text-sm">
          Terakhir diperbarui: {lastUpdated}
        </p>

        <div className="text-muted mt-8 leading-relaxed">{intro}</div>

        {children}
      </article>
    </main>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-12">
      <h2 className="text-[clamp(22px,2.2vw,28px)] leading-[1.25] font-bold tracking-[-0.02em]">
        {title}
      </h2>
      <div className="text-muted mt-4 flex flex-col gap-4 leading-relaxed">
        {children}
      </div>
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export function SubTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-ink font-semibold">{children}</h3>;
}

export function EmailLink({ email }: { email: string }) {
  return (
    <a
      href={`mailto:${email}`}
      className="text-brand font-semibold hover:underline"
    >
      {email}
    </a>
  );
}

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className="text-brand font-semibold hover:underline">
      {children}
    </Link>
  );
}
