import Image from "next/image";

/** Layar pertama. Benda di sekelilingnya contoh sistem yang kami buat. */
export function Hero() {
  return (
    <section className="hero">
      <h1>
        Website, aplikasi, dan sistem internal yang dibuat sesuai{" "}
        <span className="marker">kebutuhan Anda</span>
      </h1>
      <p className="lead">Ceritakan cara kerjanya, kami buatkan sistemnya.</p>
      <div className="actions">
        <a className="btn" href="#kontak">
          Konsultasi gratis
        </a>
        <a className="btn btn-light" href="#layanan">
          Coba contohnya
        </a>
      </div>

      <Image
        className="device device-receipt"
        src="/beranda/struk.webp"
        alt="Struk belanja dari sistem kasir"
        width={527}
        height={820}
        sizes="230px"
      />
      <Image
        className="device device-pos"
        src="/beranda/hp-kasir.webp"
        alt="Aplikasi kasir di HP"
        width={551}
        height={820}
        sizes="340px"
        preload
      />
      <Image
        className="device device-laptop"
        src="/beranda/laptop-erp.webp"
        alt="Sistem ERP di laptop"
        width={1100}
        height={925}
        sizes="390px"
      />
      <Image
        className="device device-web"
        src="/beranda/hp-website.webp"
        alt="Website kedai kopi di HP"
        width={529}
        height={820}
        sizes="340px"
        preload
      />
    </section>
  );
}
