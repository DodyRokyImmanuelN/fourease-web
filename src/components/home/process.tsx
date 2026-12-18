const steps = [
  {
    title: "Konsultasi",
    description: "Ceritakan kondisi usaha dan masalah yang ingin diselesaikan.",
    output: "Ringkasan kebutuhan",
  },
  {
    title: "Analisis kebutuhan",
    description:
      "Kami pelajari alur kerja tim Anda dan memilih fitur yang benar-benar dipakai.",
    output: "Dokumen alur kerja dan fitur",
  },
  {
    title: "Proposal",
    description: "Ruang lingkup, jadwal, dan biaya dibahas sampai disepakati.",
    output: "Proposal tertulis",
  },
  {
    title: "Pengembangan",
    description: "Sistem dibangun bertahap dan bisa Anda coba di setiap tahap.",
    output: "Akses ke versi uji",
  },
  {
    title: "Serah terima",
    description: "Pengujian bersama tim Anda sebelum sistem dipakai.",
    output: "Pelatihan dan dokumentasi",
  },
  {
    title: "Pendampingan",
    description: "Perbaikan dan pengembangan lanjutan setelah sistem berjalan.",
    output: "Pembaruan sesuai kesepakatan",
  },
];

export function Process() {
  return (
    <section
      id="proses"
      className="bg-sage scroll-mt-20 px-6 py-24 md:px-8 md:py-26"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-[640px]">
          <h2 className="text-[clamp(32px,3.4vw,46px)] leading-[1.12] font-bold tracking-[-0.025em]">
            Proses Kerja
          </h2>
          <p className="text-muted mt-3.5">
            Setiap proyek melewati tahapan yang sama, dan di setiap tahap ada
            hasil yang bisa Anda pegang.
          </p>
        </div>

        <ol className="mt-14 grid gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step) => (
            <li
              key={step.title}
              className="border-brand relative border-t-2 pt-6 pr-8"
            >
              <span
                aria-hidden="true"
                className="bg-brand ring-sage absolute -top-2 left-0 size-3.5 rounded-full ring-4"
              />
              <h3 className="text-[21px] leading-[1.3] font-bold tracking-[-0.015em]">
                {step.title}
              </h3>
              <p className="text-muted mt-1.5">{step.description}</p>
              <p className="mt-3 text-sm">
                <span className="text-muted">Yang Anda terima:</span>{" "}
                <strong className="font-semibold">{step.output}</strong>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
