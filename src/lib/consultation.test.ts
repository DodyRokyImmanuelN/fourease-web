import { describe, expect, it } from "vitest";
import { parseConsultation } from "@/lib/consultation";

function form(overrides: Record<string, string | null> = {}) {
  const data: Record<string, string | null> = {
    nama: "Budi",
    usaha: "Toko Budi",
    kontak: "081234567890",
    layanan: "Sistem Internal",
    cerita: "Stok di gudang sering tidak cocok.",
    setuju: "on",
    ...overrides,
  };
  const formData = new FormData();
  for (const [key, value] of Object.entries(data)) {
    if (value !== null) formData.set(key, value);
  }
  return formData;
}

describe("parseConsultation", () => {
  it("menerima isian yang lengkap", () => {
    expect(parseConsultation(form()).success).toBe(true);
  });

  it("menerima email sebagai kontak", () => {
    expect(
      parseConsultation(form({ kontak: "budi@example.com" })).success,
    ).toBe(true);
  });

  it("menolak kontak yang bukan nomor atau email", () => {
    expect(parseConsultation(form({ kontak: "halo halo" })).success).toBe(
      false,
    );
  });

  it("menolak jika persetujuan tidak dicentang", () => {
    expect(parseConsultation(form({ setuju: null })).success).toBe(false);
  });

  it("menolak cerita yang terlalu pendek", () => {
    expect(parseConsultation(form({ cerita: "halo" })).success).toBe(false);
  });
});
