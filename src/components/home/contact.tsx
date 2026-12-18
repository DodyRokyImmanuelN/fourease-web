import { ContactForm } from "@/components/home/contact-form";
import { MarkO } from "@/components/mark-o";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getSiteConfig } from "@/server/site-config";

export function Contact() {
  const { whatsappNumber, contactEmail } = getSiteConfig();
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Halo Fourease, saya ingin konsultasi.",
  );

  return (
    <section
      id="kontak"
      className="bg-sand scroll-mt-20 px-6 pt-24 pb-28 md:px-8"
    >
      <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-18">
        <div>
          <h2 className="text-[clamp(32px,3.4vw,46px)] leading-[1.12] font-bold tracking-[-0.025em]">
            Konsultasikan kebutuhan Anda
          </h2>
          <p className="text-muted mt-3.5 max-w-[420px]">
            Isi formulir berikut. Admin kami akan menghubungi Anda paling lambat
            1x24 jam di hari kerja untuk menjadwalkan konsultasi.
          </p>
          <ul className="mt-8 flex flex-col gap-3.5">
            <li className="flex gap-3">
              <MarkO className="text-brand mt-1.5 size-3.5 shrink-0" />
              Konsultasi lewat telepon, video call, atau tatap muka
            </li>
            <li className="flex gap-3">
              <MarkO className="text-brand mt-1.5 size-3.5 shrink-0" />
              Data Anda hanya dipakai untuk menghubungi Anda
            </li>
          </ul>
          <div className="text-brand mt-9 flex flex-wrap gap-x-8 gap-y-3 font-semibold">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Chat WhatsApp <span aria-hidden="true">→</span>
            </a>
            <a href={`mailto:${contactEmail}`} className="hover:underline">
              Kirim email <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
