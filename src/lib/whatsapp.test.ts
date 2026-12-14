import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl } from "./whatsapp";

describe("buildWhatsAppUrl", () => {
  it("Mengubah awalan 0 menjadi kode negara 62", () => {
    expect(buildWhatsAppUrl("0812-3456-7890", "Halo")).toBe(
      "https://wa.me/6281234567890?text=Halo",
    );
  });
  it("Membuang tanda + dan spasi", () => {
    expect(buildWhatsAppUrl("+62 812 3456 7890", "Halo")).toBe(
      "https://wa.me/6281234567890?text=Halo",
    );
  });
  it("Melakukan encode pada pesan pembuka", () => {
    expect(
      buildWhatsAppUrl("6281234567890", "Halo fourease, saya mau konsultasi"),
    ).toBe(
      "https://wa.me/6281234567890?text=Halo%20fourease%2C%20saya%20mau%20konsultasi",
    );
  });
});
