import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getSiteConfig } from "@/server/site-config";

const OPENING_MESSAGE =
  "Halo Fourease, saya ingin konsultasi tentang pembuatan website atau aplikasi.";

export function WhatsAppButton() {
  const { whatsappNumber } = getSiteConfig();
  const href = buildWhatsAppUrl(whatsappNumber, OPENING_MESSAGE);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp dengan Fourease"
      className="floating-whatsapp bg-brand hover:bg-brand-dark focus-visible:outline-brand-dark fixed right-4 bottom-4 z-50 rounded-full px-5 py-3 font-semibold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      Chat WhatsApp
    </a>
  );
}
