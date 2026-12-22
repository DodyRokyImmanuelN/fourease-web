export function Faq({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  return (
    <section
      id="faq"
      className="content-in scroll-mt-20 px-6 py-24 md:px-8 md:py-28"
    >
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
          {items.map((faq, index) => (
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
              <p className="text-muted pr-10 pb-5 whitespace-pre-line">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
