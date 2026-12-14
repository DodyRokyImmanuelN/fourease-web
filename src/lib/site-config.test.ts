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
    });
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
