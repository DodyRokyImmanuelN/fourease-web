import Image from "next/image";
import Link from "next/link";
import type { PublicProject } from "@/content/projects";

export const ERP_SLUG = "erp-gudang-ekspor-impor";

/** Proyek ERP punya judul dan gambar yang dibuat khusus untuk beranda. */
const ERP = {
  title: "Enterprise Resource Planning",
  text: "Stok, produksi, dan keuangan dalam satu sistem.",
  image: {
    url: "/beranda/erp.webp",
    alt: "Sistem ERP dengan persediaan, produksi, pembelian, dan laporan keuangan",
    width: 1600,
    height: 1000,
  },
};

/** Satu proyek yang dipilih di admin untuk tampil di beranda. */
export function FeaturedProject({
  project,
}: {
  project: Pick<PublicProject, "slug" | "title" | "summary" | "cover"> | null;
}) {
  const { title, text, image } =
    project && project.slug !== ERP_SLUG && project.cover
      ? { title: project.title, text: project.summary, image: project.cover }
      : ERP;
  return (
    <section id="portofolio" className="wrap section-tail">
      <div className="project">
        <div className="project-text">
          <h2>{title}</h2>
          <p>{text}</p>
          <Link
            className="btn btn-dark"
            href={project ? `/portofolio/${project.slug}` : "/portofolio"}
          >
            Lihat studi kasus
          </Link>
          <Link className="project-more" href="/portofolio">
            Semua portofolio
          </Link>
        </div>
        <div className="project-screen">
          <Image
            src={image.url}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="(min-width: 800px) 920px, 200vw"
          />
        </div>
      </div>
    </section>
  );
}
