import { z } from "zod";

const siteConfigSchema = z.object({
  CONTACT_WHATSAPP_NUMBER: z
    .string()
    .regex(
      /^62\d{8,13}$/,
      "harus diawali 62 dan hanya angka, contoh 6281234567890",
    ),
  CONTACT_EMAIL: z.email("harus berupa alamat email"),
  NOTIFY_EMAILS: z
    .string()
    .transform((value) =>
      value
        .split(",")
        .map((email) => email.trim())
        .filter(Boolean),
    )
    .pipe(
      z
        .array(z.email("berisi alamat email yang tidak valid"))
        .min(1, "minimal satu email"),
    ),
  // Opsional. Kosong = tautan Instagram tidak ditampilkan.
  INSTAGRAM_URL: z
    .string()
    .optional()
    .transform((value) => value?.trim() || undefined)
    .pipe(
      z
        .url({
          protocol: /^https$/,
          hostname: /^(www\.)?instagram\.com$/,
          error: "harus alamat https://www.instagram.com/nama_akun",
        })
        .optional(),
    ),
  // Opsional. Kosong = Meta Pixel tidak aktif.
  META_PIXEL_ID: z
    .string()
    .optional()
    .transform((value) => value?.trim() || undefined)
    .pipe(
      z
        .string()
        .regex(/^\d{10,20}$/, "hanya angka, contoh 123456789012345")
        .optional(),
    ),
});

export type SiteConfig = {
  whatsappNumber: string;
  contactEmail: string;
  notifyEmails: string[];
  instagramUrl?: string;
  metaPixelId?: string;
};

export function parseSiteConfig(
  env: Record<string, string | undefined>,
): SiteConfig {
  const result = siteConfigSchema.safeParse(env);

  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Pengaturan situs di env tidak valid:\n${problems}`);
  }

  return {
    whatsappNumber: result.data.CONTACT_WHATSAPP_NUMBER,
    contactEmail: result.data.CONTACT_EMAIL,
    notifyEmails: result.data.NOTIFY_EMAILS,
    instagramUrl: result.data.INSTAGRAM_URL,
    metaPixelId: result.data.META_PIXEL_ID,
  };
}
