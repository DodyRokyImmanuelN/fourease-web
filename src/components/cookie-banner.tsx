"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  chooseCookies,
  isBannerOpen,
  openCookieSettings,
  subscribeConsent,
} from "@/lib/cookie-consent";

const BUTTON =
  "bg-brand hover:bg-brand-dark focus-visible:outline-brand-dark flex-1 cursor-pointer rounded-lg px-6 py-3 font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 md:flex-none";

/** Kotak pilihan cookie. Tombol WhatsApp melayang disembunyikan selama terbuka. */
export function CookieBanner() {
  const open = useSyncExternalStore(
    subscribeConsent,
    isBannerOpen,
    () => false,
  );
  if (!open) return null;

  return (
    <section
      aria-label="Pilihan cookie"
      className="cookie-banner border-line fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[1000px] rounded-2xl border bg-white p-5 shadow-[0_16px_48px_rgba(28,61,18,0.18)] md:bottom-5 md:flex md:items-center md:gap-8 md:px-7"
    >
      <p className="text-[15px] leading-relaxed">
        Kami memakai cookie untuk mengetahui iklan mana yang membawa pengunjung
        ke sini. Cookie ini baru aktif kalau Anda setuju.{" "}
        <Link
          href="/kebijakan-privasi"
          className="text-brand font-semibold hover:underline"
        >
          Kebijakan Privasi
        </Link>
      </p>
      <div className="mt-4 flex shrink-0 gap-3 md:mt-0">
        <button
          type="button"
          className={BUTTON}
          onClick={() => chooseCookies("rejected")}
        >
          Tolak
        </button>
        <button
          type="button"
          className={BUTTON}
          onClick={() => chooseCookies("accepted")}
        >
          Terima
        </button>
      </div>
    </section>
  );
}

/** Tautan di footer untuk mengubah pilihan. */
export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className="cursor-pointer underline-offset-4 transition-colors hover:text-white hover:underline"
    >
      Pengaturan cookie
    </button>
  );
}
