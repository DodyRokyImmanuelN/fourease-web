"use client";

import { useEffect } from "react";

/**
 * Tautan ke bagian halaman (misalnya /#layanan) tetap berfungsi saat ditekan
 * lagi. Next.js tidak menggulung halaman kalau alamatnya sudah sama.
 */
export function AnchorScroll() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey) return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href*='#']");
      if (!link || link.target === "_blank" || !link.hash) return;
      if (link.href !== window.location.href) return;
      document
        .getElementById(decodeURIComponent(link.hash.slice(1)))
        ?.scrollIntoView();
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
