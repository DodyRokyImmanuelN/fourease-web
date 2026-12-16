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
      className="fixed right-4 bottom-4 z-50 rounded-full bg-green-600 px-5 py-3 font-semibold text-white shadow-lg hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      Chat WhatsApp
    </a>
  );
}
