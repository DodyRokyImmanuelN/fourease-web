/**
 * Skeleton untuk bagian yang dibaca dari database saat halaman dibuka.
 * Ukurannya dibuat sama dengan isi aslinya supaya halaman tidak loncat saat
 * isi muncul. Tidak ada teks asli di sini supaya tidak tercatat dua kali oleh
 * mesin pencari.
 */

function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

function Loading({ label }: { label: string }) {
  return <span className="sr-only">{label}</span>;
}

/** Garis-garis teks paragraf. Baris terakhir lebih pendek. */
function TextLines({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-2.5 ${className}`}>
      {Array.from({ length: lines }, (_, i) => (
        <Bone
          key={i}
          className={`h-4 ${i === lines - 1 ? "w-3/5" : "w-full"}`}
        />
      ))}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div>
      <Bone className="aspect-[16/10] rounded-xl" />
      <Bone className="mt-4 h-3.5 w-1/2" />
      <Bone className="mt-3 h-6 w-4/5" />
      <TextLines lines={3} className="mt-3" />
    </div>
  );
}

/** Bagian Portofolio di beranda. */
export function HomePortfolioSkeleton() {
  return (
    <section
      id="portofolio"
      aria-busy="true"
      className="scroll-mt-20 px-6 py-24 md:px-8 md:py-32"
    >
      <Loading label="Memuat portofolio" />
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-[640px]">
          <Bone className="h-11 w-56" />
          <TextLines lines={2} className="mt-5" />
        </div>
        <div className="mt-16 flex flex-col gap-24">
          {[0, 1].map((index) => (
            <div
              key={index}
              className={`flex flex-col items-center gap-10 lg:gap-18 ${index % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"}`}
            >
              <Bone className="aspect-[16/10] w-full rounded-2xl lg:w-[58%]" />
              <div className="w-full lg:flex-1">
                <Bone className="h-9 w-3/4" />
                <TextLines lines={3} className="mt-4" />
                <div className="mt-6 flex gap-9">
                  <Bone className="h-10 w-24" />
                  <Bone className="h-10 w-24" />
                  <Bone className="h-10 w-24" />
                </div>
                <Bone className="mt-7 h-5 w-36" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Bagian FAQ di beranda. */
export function HomeFaqSkeleton() {
  return (
    <section
      id="faq"
      aria-busy="true"
      className="scroll-mt-20 px-6 py-24 md:px-8 md:py-28"
    >
      <Loading label="Memuat pertanyaan yang sering diajukan" />
      <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-22">
        <div>
          <Bone className="h-11 w-4/5" />
          <Bone className="mt-3 h-11 w-3/5" />
          <TextLines lines={2} className="mt-5 max-w-[360px]" />
        </div>
        <div className="border-line border-b">
          <div className="border-line border-t py-5">
            <Bone className="h-6 w-3/4" />
            <TextLines lines={3} className="mt-5 pr-10" />
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="border-line border-t py-5">
              <Bone className={`h-6 ${i % 2 ? "w-2/3" : "w-4/5"}`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Filter kategori dan kartu di halaman Portofolio. */
export function ProjectGridSkeleton() {
  return (
    <div aria-busy="true">
      <Loading label="Memuat portofolio" />
      <div className="mt-10 flex flex-wrap gap-2">
        {["w-20", "w-24", "w-24", "w-36"].map((width, i) => (
          <Bone key={i} className={`h-10 rounded-full ${width}`} />
        ))}
      </div>
      <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Kartu di halaman Artikel. */
export function ArticleGridSkeleton() {
  return (
    <div aria-busy="true">
      <Loading label="Memuat artikel" />
      <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

function BreadcrumbSkeleton() {
  return (
    <div className="flex gap-2">
      <Bone className="h-4 w-16" />
      <Bone className="h-4 w-24" />
      <Bone className="h-4 w-40" />
    </div>
  );
}

/** Halaman detail proyek. */
export function ProjectDetailSkeleton() {
  return (
    <div aria-busy="true" className="mx-auto max-w-[1000px]">
      <Loading label="Memuat proyek" />
      <BreadcrumbSkeleton />
      <Bone className="mt-9 h-12 w-3/4" />
      <TextLines lines={2} className="mt-5 max-w-[720px]" />
      <div className="mt-7 flex flex-wrap gap-10">
        {[0, 1, 2, 3].map((i) => (
          <Bone key={i} className="h-10 w-24" />
        ))}
      </div>
      <Bone className="mt-10 aspect-[16/10] w-full rounded-2xl" />
      <div className="mx-auto mt-14 max-w-[760px]">
        <Bone className="h-8 w-40" />
        <TextLines lines={4} className="mt-5" />
      </div>
    </div>
  );
}

/** Halaman detail artikel. */
export function ArticleDetailSkeleton() {
  return (
    <div aria-busy="true" className="mx-auto max-w-[760px]">
      <Loading label="Memuat artikel" />
      <BreadcrumbSkeleton />
      <Bone className="mt-9 h-11 w-full" />
      <Bone className="mt-3 h-11 w-2/3" />
      <Bone className="mt-5 h-4 w-56" />
      <Bone className="mt-8 aspect-[16/9] w-full rounded-2xl" />
      <TextLines lines={5} className="mt-10" />
      <TextLines lines={4} className="mt-8" />
    </div>
  );
}

/** Isi Kebijakan Privasi dan Syarat & Ketentuan (judulnya sudah tampil). */
export function LegalBodySkeleton() {
  return (
    <div aria-busy="true">
      <Loading label="Memuat isi halaman" />
      <Bone className="mt-4 h-4 w-52" />
      <TextLines lines={4} className="mt-8" />
      <Bone className="mt-10 h-7 w-1/2" />
      <TextLines lines={5} className="mt-5" />
      <Bone className="mt-10 h-7 w-2/5" />
      <TextLines lines={4} className="mt-5" />
    </div>
  );
}
