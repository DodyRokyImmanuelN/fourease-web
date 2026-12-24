"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { getCookieChoice, subscribeConsent } from "@/lib/cookie-consent";
import { startPixel, stopPixel, trackPixel } from "@/lib/meta-pixel";

/**
 * Mencatat halaman yang dibuka dan klik tautan WhatsApp ke Meta Pixel. Tidak
 * memuat apa pun dari Meta sebelum pengunjung menerima cookie.
 */
export function MetaPixel({ pixelId }: { pixelId: string }) {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  const accepted =
    useSyncExternalStore(subscribeConsent, getCookieChoice, () => null) ===
    "accepted";

  useEffect(() => {
    if (!accepted) {
      stopPixel();
      return;
    }
    startPixel(pixelId);
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    trackPixel("PageView");
  }, [accepted, pathname, pixelId]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('a[href^="https://wa.me/"]')) trackPixel("Contact");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
