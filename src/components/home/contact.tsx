import { ContactForm } from "@/components/home/contact-form";
import { CloverIcon } from "@/components/home/system-strip";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getSiteConfig } from "@/server/site-config";

const nextSteps = [
  "Kami balas maksimal 1x24 jam di hari kerja",
  "Ngobrol soal kebutuhan Anda",
  "Anda terima rancangan dan rincian biaya",
];

export function Contact() {
  const { whatsappNumber } = getSiteConfig();

  return (
    <section id="kontak" className="contact">
      <div className="contact-inner">
        <div>
          <h2>Cerita dulu, gratis.</h2>
          <ul>
            {nextSteps.map((step) => (
              <li key={step}>
                <CloverIcon />
                {step}
              </li>
            ))}
          </ul>
          <a
            className="contact-whatsapp"
            href={buildWhatsAppUrl(
              whatsappNumber,
              "Halo Fourease, saya ingin konsultasi.",
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Lebih suka chat WhatsApp?
          </a>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
