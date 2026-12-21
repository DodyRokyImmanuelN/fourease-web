/**
 * Logika murni tanpa database: boleh dipakai di browser (form admin) maupun server.
 */
export type ProjectCategoryValue = "website" | "aplikasi" | "sistem-internal";

export const CATEGORIES: { value: ProjectCategoryValue; label: string }[] = [
  { value: "website", label: "Website" },
  { value: "aplikasi", label: "Aplikasi" },
  { value: "sistem-internal", label: "Sistem internal" },
];

/** Ubah judul menjadi alamat: "Sistem Kasir Apotek!" -> "sistem-kasir-apotek". */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}
