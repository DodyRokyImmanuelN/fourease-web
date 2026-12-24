import Image from "next/image";
import Link from "next/link";

/** Satu proyek unggulan. `href` ke studi kasusnya, atau ke daftar portofolio. */
export function FeaturedProject({ href }: { href: string }) {
  return (
    <section id="portofolio" className="wrap section-tail">
      <div className="project">
        <div className="project-text">
          <h2>Enterprise Resource Planning</h2>
          <p>Stok, produksi, dan keuangan dalam satu sistem.</p>
          <Link className="btn btn-dark" href={href}>
            Lihat studi kasus
          </Link>
          <Link className="project-more" href="/portofolio">
            Semua portofolio
          </Link>
        </div>
        <div className="project-screen">
          <Image
            src="/beranda/erp.webp"
            alt="Sistem ERP dengan persediaan, produksi, pembelian, dan laporan keuangan"
            width={1600}
            height={1000}
            sizes="(min-width: 800px) 920px, 200vw"
          />
        </div>
      </div>
    </section>
  );
}
