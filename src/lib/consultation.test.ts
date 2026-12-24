import { describe, expect, it } from "vitest";
import { parseConsultation, toIntakePayload } from "@/lib/consultation";
import { NEEDS } from "@/lib/needs";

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

  it("menerima semua pilihan kebutuhan yang tampil di formulir", () => {
    for (const need of NEEDS) {
      expect(parseConsultation(form({ layanan: need.service })).success).toBe(
        true,
      );
    }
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

describe("kiriman ke sistem agent", () => {
  it("ID kiriman yang valid ikut terbaca, yang rusak diabaikan", () => {
    const id = "3f1c2b8e-6a4d-4e2f-9b1a-2c3d4e5f6a7b";
    const ok = parseConsultation(form({ kirimanId: id }));
    expect(ok.success && ok.data.kirimanId).toBe(id);
    const bad = parseConsultation(form({ kirimanId: "bukan-uuid" }));
    expect(bad.success && bad.data.kirimanId).toBeUndefined();
  });

  it("membentuk data untuk penerima formulir, termasuk waktu persetujuan", () => {
    const parsed = parseConsultation(form({ usaha: "" }));
    if (!parsed.success) throw new Error("isian harus valid");
    expect(
      toIntakePayload(parsed.data, "id-1", new Date("2026-12-20T07:00:00Z")),
    ).toEqual({
      kirimanId: "id-1",
      nama: "Budi",
      kontak: "081234567890",
      layanan: "Sistem Internal",
      cerita: "Stok di gudang sering tidak cocok.",
      setujuPada: "2026-12-20T07:00:00.000Z",
    });
  });
});
