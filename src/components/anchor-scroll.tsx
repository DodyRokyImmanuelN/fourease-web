"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Berapa lama posisi dijaga setelah pindah halaman, sampai isinya tampil. */
const SETTLE_MS = 1000;

/** Bagian yang sedang tampil. Salinan yang tersembunyi dilewati. */
function findSection(hash: string): Element | undefined {
  const id = CSS.escape(decodeURIComponent(hash.slice(1)));
  return [...document.querySelectorAll(`#${id}`)].find(
    (element) => element.getClientRects().length > 0,
  );
}

/**
 * Memastikan tautan selalu membawa pengunjung ke tempat yang benar.
 *
 * Halaman yang baru ditinggalkan tetap disimpan Next.js dalam keadaan
 * tersembunyi. Akibatnya Next.js kadang menggulung ke bagian yang belum tampil
 * (tidak bergerak sama sekali), atau memakai tujuan dari tautan sebelumnya
 * sehingga halaman baru terbuka di bagian bawah.
 */
export function AnchorScroll() {
  const pathname = usePathname();
  const pending = useRef<{ pathname: string; hash: string } | null>(null);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank") return;
      if (link.origin !== window.location.origin) return;

      if (link.pathname !== window.location.pathname) {
        pending.current = { pathname: link.pathname, hash: link.hash };
        return;
      }
      pending.current = null;
      // Next.js tidak menggulung halaman kalau alamatnya sudah sama.
      if (link.href !== window.location.href) return;
      if (link.hash) findSection(link.hash)?.scrollIntoView();
      else window.scrollTo({ top: 0 });
    }
    // Tombol kembali: biarkan browser memulihkan posisi terakhir.
    function onPopState() {
      pending.current = null;
    }
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  useEffect(() => {
    const target = pending.current;
    if (!target || target.pathname !== pathname) return;
    pending.current = null;

    const until = performance.now() + SETTLE_MS;
    let frame = 0;
    function settle() {
      if (target!.hash) {
        findSection(target!.hash)?.scrollIntoView({ behavior: "instant" });
      } else if (window.scrollY !== 0) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      if (performance.now() < until) frame = requestAnimationFrame(settle);
    }
    // Begitu pengunjung menggulung atau menekan sesuatu, berhenti menjaga.
    function stop() {
      cancelAnimationFrame(frame);
      for (const name of INPUTS) window.removeEventListener(name, stop);
    }
    const INPUTS = ["wheel", "touchstart", "pointerdown", "keydown"];
    for (const name of INPUTS)
      window.addEventListener(name, stop, { passive: true });
    settle();
    return stop;
  }, [pathname]);

  return null;
}
