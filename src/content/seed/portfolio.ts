/**
 * Portofolio awal (sebelum ada di database). Dipakai sebagai cadangan kalau database
 * belum berisi proyek atau sedang tidak bisa dibaca, dan sebagai sumber perintah
 * `node admin.mjs impor-portofolio` yang memindahkannya ke database.
 */
export type SeedProject = {
  slug: string;
  title: string;
  summary: string;
  category: "website" | "aplikasi" | "sistem-internal";
  industry: string;
  projectType: string;
  year: number | null;
  features: string[];
  image: { file: string; alt: string };
};

export const SEED_PROJECTS: SeedProject[] = [
  {
    slug: "sistem-kasir-apotek",
    title: "Sistem Kasir Apotek",
    summary:
      "Aplikasi kasir dan stok apotek: pindai barcode, promo dan member, stok per batch dengan pengingat kedaluwarsa, shift kasir, sampai laporan laba.",
    category: "aplikasi",
    industry: "Apotek",
    projectType: "Aplikasi desktop",
    year: 2026,
    features: [
      "Kasir dengan pindai barcode, promo, dan member",
      "Stok per batch dengan pengingat kedaluwarsa",
      "Shift kasir dan rekap setoran",
      "Laporan penjualan dan laba",
    ],
    image: {
      file: "kasir-apotek.webp",
      alt: "Tampilan halaman kasir apotek dengan daftar obat, keranjang belanja, dan pembayaran QRIS",
    },
  },
  {
    slug: "erp-gudang-ekspor-impor",
    title: "ERP Gudang Ekspor-Impor",
    summary:
      "Sistem internal untuk usaha ekspor-impor ambal dan perabotan rumah: stok di beberapa gudang, pembelian, produksi, penjualan, kasir, dan laporan keuangan.",
    category: "sistem-internal",
    industry: "Ekspor-impor",
    projectType: "Sistem internal",
    year: null,
    features: [
      "Stok di beberapa gudang",
      "Pembelian dan produksi",
      "Penjualan dan kasir",
      "Laporan keuangan",
    ],
    image: {
      file: "erp-gudang.webp",
      alt: "Tampilan dashboard gudang dengan daftar stok ambal dan perabotan, status produksi, pembelian, dan laporan keuangan",
    },
  },
];
