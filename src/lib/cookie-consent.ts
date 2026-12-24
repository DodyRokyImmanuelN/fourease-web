/** Pilihan pengunjung soal cookie iklan. Disimpan di browser pengunjung. */

export type CookieChoice = "accepted" | "rejected";

const STORAGE_KEY = "fourease-cookie";

const listeners = new Set<() => void>();
let choice: CookieChoice | null = null;
let loaded = false;
let settingsOpen = false;

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "accepted" || saved === "rejected") choice = saved;
  } catch {
    // Penyimpanan browser diblokir: pilihan berlaku sampai halaman ditutup.
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCookieChoice() {
  load();
  return choice;
}

/** Kotak tampil kalau belum memilih, atau dibuka lagi lewat footer. */
export function isBannerOpen() {
  load();
  return choice === null || settingsOpen;
}

export function chooseCookies(next: CookieChoice) {
  load();
  choice = next;
  settingsOpen = false;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Lihat catatan di load().
  }
  notify();
}

export function openCookieSettings() {
  settingsOpen = true;
  notify();
}
