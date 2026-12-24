import type { SERVICES } from "@/lib/consultation";

export type Service = (typeof SERVICES)[number];

/**
 * Pilihan "Lagi butuh apa?" di formulir konsultasi. `service` adalah nilai yang
 * dikirim ke email dan sistem agent.
 */
export const NEEDS: { service: Service; label: string; question: string }[] = [
  {
    service: "Point of Sale (POS)",
    label: "Point of Sale",
    question: "Jualannya apa, dan sekarang dicatat di mana?",
  },
  {
    service: "ERP",
    label: "ERP",
    question: "Bagian mana yang paling ingin dirapikan dulu?",
  },
  {
    service: "CRM",
    label: "CRM",
    question: "Sekarang calon pelanggan dicatat di mana?",
  },
  {
    service: "HRIS",
    label: "HRIS",
    question: "Berapa orang timnya, dan absennya sekarang bagaimana?",
  },
  {
    service: "LMS",
    label: "LMS",
    question: "Untuk sekolah, kursus, atau pelatihan tim?",
  },
  {
    service: "Website & Company Profile",
    label: "Website",
    question: "Websitenya untuk apa, dan siapa yang akan membukanya?",
  },
  {
    service: "Aplikasi Web & Mobile",
    label: "Aplikasi",
    question: "Aplikasinya dipakai siapa, dan untuk apa?",
  },
  {
    service: "Belum tahu, ingin konsultasi dulu",
    label: "Belum tahu",
    question: "Tidak apa-apa. Apa yang paling bikin repot sekarang?",
  },
];

const EVENT = "fourease:pilih-kebutuhan";

/** Dipanggil tombol "Mau yang seperti ini" supaya formulir langsung terpilih. */
export function chooseNeed(service: Service) {
  window.dispatchEvent(new CustomEvent<Service>(EVENT, { detail: service }));
}

export function onNeedChosen(listener: (service: Service) => void) {
  function handle(event: Event) {
    listener((event as CustomEvent<Service>).detail);
  }
  window.addEventListener(EVENT, handle);
  return () => window.removeEventListener(EVENT, handle);
}
