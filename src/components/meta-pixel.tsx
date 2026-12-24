"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { startPixel, trackPixel } from "@/lib/meta-pixel";

/** Mencatat halaman yang dibuka dan klik tautan WhatsApp ke Meta Pixel. */
export function MetaPixel({ pixelId }: { pixelId: string }) {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    startPixel(pixelId);
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    trackPixel("PageView");
  }, [pathname, pixelId]);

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
