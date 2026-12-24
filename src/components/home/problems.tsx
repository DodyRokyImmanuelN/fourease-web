import Image from "next/image";

const files = [
  { name: "rekap november.xlsx", saved: "30 Nov 21.14", size: "48 KB" },
  { name: "rekap november (1).xlsx", saved: "1 Des 08.02", size: "48 KB" },
  { name: "rekap november FINAL.xlsx", saved: "2 Des 22.41", size: "51 KB" },
  { name: "rekap november FINAL 2.xlsx", saved: "3 Des 23.57", size: "53 KB" },
  { name: "rekap november FIX.xlsx", saved: "5 Des 00.12", size: "53 KB" },
];

const rows = [
  ["Gula 1 kg", "24"],
  ["Kopi bubuk", "12"],
  ["Teh kotak", "40"],
  ["Susu UHT", "31"],
];

/** Masalah sehari-hari, digambarkan lewat hal yang biasa dilihat pemilik usaha. */
export function Problems() {
  return (
    <section id="masalah" className="wrap section-tail">
      <div className="heading">
        <h2>Dari ribet jadi beres</h2>
      </div>
      <div className="problems">
        <div className="problem problem-main">
          <Image
            src="/beranda/hp-pesan.webp"
            alt="Layar HP penuh pesan dari calon pelanggan"
            width={468}
            height={820}
            sizes="(min-width: 800px) 330px, 72vw"
          />
          <h3>Pertanyaan yang sama tidak perlu dijawab satu per satu</h3>
        </div>

        <div className="problem">
          <div aria-hidden="true" className="window">
            <p className="window-bar">
              <i />
              <i />
              <i />
              Laporan toko
            </p>
            {files.map((file) => (
              <p key={file.name} className="file">
                <svg width="18" height="20" viewBox="0 0 18 20">
                  <path d="M2 0h9l5 5v15H2z" fill="#1d7a45" />
                  <path
                    d="M5 9h8v7H5zM9 9v7M5 12.5h8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1.2"
                  />
                </svg>
                {file.name}
                <span>{file.saved}</span>
                <span className="file-size">{file.size}</span>
              </p>
            ))}
          </div>
          <h3>Banyak file jadi satu laporan</h3>
        </div>

        <div className="problem">
          <div aria-hidden="true" className="window sheet">
            <p>
              <i />
              <i>A</i>
              <i>B</i>
              <i>C</i>
            </p>
            <p>
              <i>1</i>
              <b>Barang</b>
              <b>Sisa</b>
              <span />
            </p>
            {rows.map(([name, stock], i) => (
              <p key={name}>
                <i>{i + 2}</i>
                <span>{name}</span>
                <span className={i === 0 ? "cell-active" : undefined}>
                  {stock}
                  {i === 0 && (
                    <span className="comment">
                      <b>Sari</b>
                      Di rak cuma ada 19, Kak
                    </span>
                  )}
                </span>
                <span />
              </p>
            ))}
          </div>
          <h3>Catatan dan rak selalu cocok</h3>
        </div>
      </div>
    </section>
  );
}
