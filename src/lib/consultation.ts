import { z } from "zod";

export const SERVICES = [
  "Website & Company Profile",
  "Aplikasi Web & Mobile",
  "Sistem Internal",
  "Belum tahu, ingin konsultasi dulu",
] as const;

export const FIELDS = [
  "nama",
  "usaha",
  "kontak",
  "layanan",
  "cerita",
  "setuju",
] as const;

function isPhoneOrEmail(value: string) {
  const phone = value.replace(/[\s-]/g, "");
  return (
    /^(\+?62|0)8\d{7,12}$/.test(phone) || z.email().safeParse(value).success
  );
}

export const consultationSchema = z.object({
  nama: z.string().trim().min(2, "Isi nama Anda (minimal 2 huruf)").max(100),
  usaha: z.string().trim().max(100).optional(),
  kontak: z
    .string()
    .trim()
    .refine(
      isPhoneOrEmail,
      "Isi nomor WhatsApp (contoh 0812...) atau email yang valid",
    ),
  layanan: z.enum(SERVICES, { error: "Pilih layanan yang dibutuhkan" }),
  cerita: z
    .string()
    .trim()
    .min(10, "Ceritakan kebutuhan Anda minimal 10 huruf")
    .max(2000),
  setuju: z.literal("on", { error: "Centang persetujuan untuk melanjutkan" }),
});

export type Consultation = z.infer<typeof consultationSchema>;

export type ConsultationState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      message: string;
      fieldErrors?: Record<string, string>;
      values?: Record<string, string>;
    };

export function parseConsultation(formData: FormData) {
  const raw = Object.fromEntries(
    FIELDS.map((field) => [field, formData.get(field) ?? undefined]),
  );
  return consultationSchema.safeParse(raw);
}
