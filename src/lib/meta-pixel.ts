/** Meta Pixel: mengukur hasil iklan Facebook dan Instagram di halaman publik. */

type PixelEvent = "PageView" | "Contact" | "Lead";

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const SCRIPT_URL = "https://connect.facebook.net/en_US/fbevents.js";

/** Muat Pixel sekali per kunjungan. */
export function startPixel(pixelId: string) {
  if (window.fbq) return;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  // Perpindahan halaman Next.js dicatat sendiri, supaya PageView tidak ganda.
  fbq.disablePushState = true;
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = SCRIPT_URL;
  document.head.append(script);

  // Matikan pencatatan otomatis atas klik tombol dan isi halaman.
  fbq("set", "autoConfig", false, pixelId);
  fbq("init", pixelId);
}

/** Kirim kejadian. Tidak melakukan apa-apa kalau Pixel tidak aktif. */
export function trackPixel(event: PixelEvent) {
  window.fbq?.("track", event);
}
