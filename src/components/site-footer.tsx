import { cacheLife } from "next/cache";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Reveal } from "@/components/reveal";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getSiteConfig } from "@/server/site-config";

const columns = [
  {
    title: "Layanan",
    links: [
      { label: "Website & Company Profile", href: "/#layanan" },
      { label: "Aplikasi Web & Mobile", href: "/#layanan" },
      { label: "Sistem Internal", href: "/layanan/sistem-internal" },
    ],
  },
  {
    title: "Fourease",
    links: [
      { label: "Portofolio", href: "/portofolio" },
      { label: "Artikel", href: "/artikel" },
      { label: "Proses Kerja", href: "/#proses" },
      { label: "Tentang", href: "/#tentang" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const { whatsappNumber, contactEmail, instagramUrl } = getSiteConfig();
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Halo Fourease, saya ingin konsultasi.",
  );
  const year = await getCurrentYear();

  return (
    <footer className="bg-brand-dark overflow-hidden px-6 pt-20 text-[#c3d1bd] md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-wrap justify-between gap-x-16 gap-y-12">
          <div className="max-w-[340px] flex-[1_1_280px]">
            <Logo tone="light" className="h-7 w-auto" />
            <p className="mt-4 leading-relaxed">
              Software house yang membuat website, aplikasi, dan sistem internal
              untuk UMKM dan usaha menengah.
            </p>
          </div>

          <div className="flex flex-[2_1_480px] flex-wrap gap-x-16 gap-y-10">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="font-semibold text-white">{column.title}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <p className="font-semibold text-white">Kontak</p>
              <ul className="mt-4 flex flex-col gap-2.5">
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    WhatsApp
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="transition-colors hover:text-white"
                  >
                    {contactEmail}
                  </a>
                </li>
                {instagramUrl && (
                  <li>
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-white"
                    >
                      Instagram
                    </a>
                  </li>
                )}
                <li>Pekanbaru, Riau</li>
              </ul>
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="mt-16">
          <Reveal className="reveal-wipe">
            <Logo tone="subtle" decorative className="h-auto w-[78%]" />
          </Reveal>
        </div>

        {/* pb-24: ruang untuk tombol WhatsApp yang melayang di kanan bawah */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 pb-24 text-sm md:pb-8">
          <p>© {year} Fourease. Semua hak dilindungi.</p>
          <Link
            href="/kebijakan-privasi"
            className="underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Kebijakan Privasi
          </Link>
          <Link
            href="/syarat-ketentuan"
            className="underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Syarat &amp; Ketentuan
          </Link>
        </div>
      </div>
    </footer>
  );
}
