import { describe, expect, it } from "vitest";
import { parseSiteConfig } from "@/lib/site-config";

const validEnv = {
  CONTACT_WHATSAPP_NUMBER: "6281234567890",
  CONTACT_EMAIL: "halo@fourease.id",
  NOTIFY_EMAILS: "a@fourease.id, b@fourease.id",
};

describe("parseSiteConfig", () => {
  it("membaca env yang valid", () => {
    expect(parseSiteConfig(validEnv)).toEqual({
      whatsappNumber: "6281234567890",
      contactEmail: "halo@fourease.id",
      notifyEmails: ["a@fourease.id", "b@fourease.id"],
      instagramUrl: undefined,
      metaPixelId: undefined,
    });
  });

  it("membaca alamat Instagram, dan menganggap kosong sama dengan tidak ada", () => {
    expect(
      parseSiteConfig({
        ...validEnv,
        INSTAGRAM_URL: "https://www.instagram.com/fourease.id",
      }).instagramUrl,
    ).toBe("https://www.instagram.com/fourease.id");
    expect(
      parseSiteConfig({ ...validEnv, INSTAGRAM_URL: "" }).instagramUrl,
    ).toBeUndefined();
  });

  it("menolak alamat Instagram yang bukan instagram.com", () => {
    expect(() =>
      parseSiteConfig({ ...validEnv, INSTAGRAM_URL: "https://contoh.com/a" }),
    ).toThrow("INSTAGRAM_URL");
    expect(() =>
      parseSiteConfig({
        ...validEnv,
        INSTAGRAM_URL: "http://instagram.com/fourease.id",
      }),
    ).toThrow("INSTAGRAM_URL");
  });

  it("membaca ID Meta Pixel, kosong berarti tidak aktif, dan menolak selain angka", () => {
    const read = (META_PIXEL_ID: string) =>
      parseSiteConfig({ ...validEnv, META_PIXEL_ID }).metaPixelId;
    expect(read("123456789012345")).toBe("123456789012345");
    expect(read("")).toBeUndefined();
    expect(() => read("<script>")).toThrow("META_PIXEL_ID");
  });

  it("menolak nomor WhatsApp yang diawali 0", () => {
    expect(() =>
      parseSiteConfig({ ...validEnv, CONTACT_WHATSAPP_NUMBER: "081234567890" }),
    ).toThrow("CONTACT_WHATSAPP_NUMBER");
  });

  it("menolak env yang kosong", () => {
    expect(() => parseSiteConfig({})).toThrow(
      "Pengaturan situs di env tidak valid",
    );
  });

  it("menolak daftar penerima yang berisi email tidak valid", () => {
    expect(() =>
      parseSiteConfig({
        ...validEnv,
        NOTIFY_EMAILS: "a@fourease.id, bukan-email",
      }),
    ).toThrow("NOTIFY_EMAILS");
  });
});
