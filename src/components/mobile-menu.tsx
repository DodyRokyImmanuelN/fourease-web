"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type NavLink = { href: string; label: string };

export function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    // Menekan logo atau bagian lain di header juga menutup menu.
    function closeOnOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutside);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutside);
    };
  }, [open]);

  return (
    <div ref={root} className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="menu-hp"
        onClick={() => setOpen(!open)}
        className="border-line flex size-11 items-center justify-center rounded-lg border"
      >
        <span className="sr-only">{open ? "Tutup menu" : "Buka menu"}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {/* Lapisan di belakang menu: sekali tekan hanya menutup menu, tanpa ikut
          menekan tautan atau tombol yang ada di bawahnya. */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 -z-10 bg-black/30"
        />
      )}

      {open && (
        <nav
          id="menu-hp"
          aria-label="Menu"
          className="border-line absolute inset-x-0 top-[calc(100%+8px)] rounded-[14px] border bg-white px-6 pb-6 shadow-lg"
        >
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="border-line block border-b py-4 text-lg font-medium"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/#kontak"
            onClick={() => setOpen(false)}
            className="bg-brand mt-4 block rounded-lg px-5 py-3.5 text-center font-semibold text-white"
          >
            Konsultasi
          </Link>
        </nav>
      )}
    </div>
  );
}
