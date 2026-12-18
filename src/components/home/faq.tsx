const faqs = [
  {
    question: "Berapa biaya membuat website atau sistem?",
    answer:
      "Biaya tergantung jumlah fitur, integrasi dengan sistem lain, dan jumlah pengguna. Setelah analisis kebutuhan, Anda menerima proposal tertulis berisi rincian biaya sebelum pekerjaan dimulai.",
  },
  {
    question: "Berapa lama proses pengerjaannya?",
    answer:
      "Tergantung ruang lingkup proyek. Jadwal setiap tahap dicantumkan di proposal, dan hasilnya bisa Anda coba sebelum lanjut ke tahap berikutnya.",
  },
  {
    question:
      "Saya belum tahu butuh website, aplikasi, atau sistem internal. Bisa dibantu?",
    answer:
      "Bisa. Ceritakan saja masalah yang ingin diselesaikan. Pada tahap konsultasi dan analisis kebutuhan, kami bantu menentukan solusi yang paling sesuai.",
  },
  {
    question: "Apakah sistem bisa dikembangkan setelah selesai?",
    answer:
      "Bisa. Sistem dibangun per modul, sehingga fitur baru dapat ditambahkan seiring berkembangnya usaha Anda.",
  },
  {
    question: "Bagaimana jika ada kendala setelah sistem digunakan?",
    answer:
      "Setelah serah terima, kami tetap mendampingi untuk perbaikan dan pengembangan lanjutan. Bentuk dan durasi pendampingan disepakati di proposal.",
  },
  {
    question: "Apakah data usaha saya aman?",
    answer:
      "Data pelanggan dan karyawan Anda hanya digunakan untuk keperluan sistem, dengan persetujuan yang jelas sesuai UU Pelindungan Data Pribadi.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 px-6 py-24 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-22">
        <div>
          <h2 className="text-[clamp(32px,3.4vw,46px)] leading-[1.12] font-bold tracking-[-0.025em]">
            Pertanyaan yang sering diajukan
          </h2>
          <p className="text-muted mt-3.5 max-w-[360px]">
            Tidak menemukan jawaban yang Anda cari?{" "}
            <a
              href="#kontak"
              className="text-brand font-semibold hover:underline"
            >
              Hubungi kami
            </a>
            .
          </p>
        </div>

        <div className="border-line border-b">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              open={index === 0}
              className="group border-line border-t"
            >
              <summary className="hover:text-brand flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold transition-colors">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="text-brand shrink-0 text-[26px] leading-none font-normal transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="text-muted pr-10 pb-5">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
