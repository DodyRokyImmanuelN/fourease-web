import { randomBytes } from "node:crypto";
import { sha256 } from "./crypto";

/**
 * Kode cadangan untuk login kalau HP hilang. Masing-masing hanya bisa dipakai sekali.
 * Format: xxxx-xxxx-xxxx (huruf kecil dan angka tanpa karakter yang mirip seperti 0/o, 1/l).
 */
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

function randomCode(): string {
  const bytes = randomBytes(12);
  let raw = "";
  for (const byte of bytes) raw += ALPHABET[byte % ALPHABET.length];
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export function generateRecoveryCodes(count = 10): string[] {
  const codes = new Set<string>();
  while (codes.size < count) codes.add(randomCode());
  return [...codes];
}

export function normalizeRecoveryCode(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function hashRecoveryCode(input: string): Buffer {
  return sha256(`recovery:${normalizeRecoveryCode(input)}`);
}

export function looksLikeRecoveryCode(input: string): boolean {
  return normalizeRecoveryCode(input).length === 12;
}
