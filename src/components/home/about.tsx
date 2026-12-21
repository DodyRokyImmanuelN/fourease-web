import { MarkO } from "@/components/mark-o";
import { Reveal } from "@/components/reveal";
import { cloverLeaves } from "@/lib/brand";

const reasons = [
  {
    title: "Langsung dengan tim pengerjaan",
    description:
      "Anda berkomunikasi dengan orang yang mengerjakan proyek, tanpa perantara.",
  },
  {
    title: "Biaya jelas sejak awal",
    description:
      "Biaya dan jadwal tertulis di proposal sebelum pekerjaan dimulai.",
  },
  {
    title: "Diuji sebelum digunakan",
    description:
      "Setiap pembaruan melewati pengujian sebelum sampai ke sistem Anda.",
  },
  {
    title: "Didampingi setelah rilis",
    description:
      "Kami tetap membantu perbaikan dan pengembangan setelah sistem berjalan.",
  },
];

export function About() {
  return (
    <section
      id="tentang"
      className="bg-brand-dark relative scroll-mt-20 overflow-hidden px-6 py-24 text-white md:px-8 md:py-28"
    >
      <Reveal className="reveal-draw absolute -right-40 -bottom-50 size-[620px]">
        <svg aria-hidden="true" viewBox="0 0 100 100" className="size-full">
          {cloverLeaves.map((d) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              fill="none"
              stroke="#27511a"
              strokeWidth="0.8"
            />
          ))}
        </svg>
      </Reveal>

      <div className="relative mx-auto grid max-w-[1200px] gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-22">
        <div>
          <h2 className="text-[clamp(30px,3.2vw,44px)] leading-[1.18] font-bold tracking-[-0.025em]">
            Tim kecil yang memegang proyek Anda dari konsultasi pertama sampai
            sistem dipakai setiap hari.
          </h2>
          <p className="mt-5 text-[#c3d1bd]">
            Fourease terdiri dari project manager, desainer, frontend developer,
            dan backend developer.
          </p>
        </div>

        <ul className="flex flex-col gap-6">
          {reasons.map((reason) => (
            <li key={reason.title} className="flex gap-3.5">
              <MarkO className="text-highlight mt-1.5 size-3.5 shrink-0" />
              <div>
                <p className="text-lg font-semibold">{reason.title}</p>
                <p className="mt-1 text-[#c3d1bd]">{reason.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
