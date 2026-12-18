import { expect, test } from "@playwright/test";

test("beranda terbuka dengan judul Fourease dan bahasa Indonesia", async ({
  page,
}) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Fourease/);
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
});

test("hero menampilkan judul dan tombol konsultasi", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "usaha Anda",
  );
  await expect(
    page.getByRole("link", { name: "Konsultasi Sekarang" }),
  ).toHaveAttribute("href", "#kontak");
});

test("section layanan menampilkan tiga layanan", async ({ page }) => {
  await page.goto("/");
  const layanan = page.locator("#layanan");
  await expect(
    layanan.getByRole("heading", { level: 2, name: "Layanan Kami" }),
  ).toBeVisible();
  await expect(layanan.getByRole("heading", { level: 3 })).toHaveCount(3);
  await expect(
    layanan.getByRole("link", { name: /Sistem Internal/ }),
  ).toHaveAttribute("href", "/layanan/sistem-internal");
});

test("section portofolio menampilkan dua proyek", async ({ page }) => {
  await page.goto("/");
  const portofolio = page.locator("#portofolio");
  await expect(portofolio.getByRole("article")).toHaveCount(2);
  await expect(
    portofolio.getByRole("heading", { name: "Sistem Kasir Apotek" }),
  ).toBeVisible();
});

test("section tentang menampilkan empat alasan", async ({ page }) => {
  await page.goto("/");
  const tentang = page.locator("#tentang");
  await expect(tentang.getByRole("heading", { level: 2 })).toContainText(
    "Tim kecil",
  );
  await expect(tentang.getByRole("listitem")).toHaveCount(4);
});

test("section proses kerja menampilkan enam tahap", async ({ page }) => {
  await page.goto("/");
  const proses = page.locator("#proses");
  await expect(proses.getByRole("listitem")).toHaveCount(6);
  await expect(
    proses.getByRole("heading", { name: "Konsultasi" }),
  ).toBeVisible();
});

test("FAQ bisa dibuka dan ditutup", async ({ page }) => {
  await page.goto("/");
  const faq = page.locator("#faq");
  await expect(faq.locator("details")).toHaveCount(6);

  const kedua = faq.locator("details").nth(1);
  await expect(kedua).not.toHaveAttribute("open");
  await kedua.locator("summary").click();
  await expect(kedua).toHaveAttribute("open", "");
});

test("section kontak menampilkan formulir lengkap", async ({ page }) => {
  await page.goto("/");
  const kontak = page.locator("#kontak");
  await expect(kontak.getByLabel("Nama", { exact: true })).toBeVisible();
  await expect(kontak.getByLabel("Ceritakan kebutuhan Anda")).toBeVisible();
  await expect(
    kontak.getByRole("button", { name: "Kirim Permintaan Konsultasi" }),
  ).toBeVisible();
  await expect(
    kontak.getByRole("link", { name: /Chat WhatsApp/ }),
  ).toHaveAttribute("href", /wa\.me/);
});

test("formulir kontak menampilkan kesalahan jika isian belum lengkap", async ({
  page,
}) => {
  await page.goto("/");
  const kontak = page.locator("#kontak");
  await kontak
    .getByRole("button", { name: "Kirim Permintaan Konsultasi" })
    .click();
  await expect(
    kontak.getByText("Isi nama Anda (minimal 2 huruf)"),
  ).toBeVisible();
  await expect(kontak.getByLabel("Nama", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
});

test("formulir kontak terkirim jika isian lengkap", async ({ page }) => {
  await page.goto("/");
  const kontak = page.locator("#kontak");
  await kontak.getByLabel("Nama", { exact: true }).fill("Budi Santoso");
  await kontak.getByLabel("Nomor WhatsApp atau email").fill("081234567890");
  await kontak
    .getByLabel("Ceritakan kebutuhan Anda")
    .fill("Stok di gudang sering tidak cocok dengan catatan kasir.");
  await kontak.getByRole("checkbox").check();
  await kontak
    .getByRole("button", { name: "Kirim Permintaan Konsultasi" })
    .click();
  await expect(kontak.getByRole("status")).toContainText("Terima kasih");
});

test("gambar portofolio tampil setelah di-scroll", async ({ page }) => {
  await page.goto("/");
  const gambar = page.locator("#portofolio [data-reveal]").first();
  await expect(gambar).toHaveAttribute("data-reveal", "armed");
  await gambar.scrollIntoViewIfNeeded();
  await expect(gambar).toHaveAttribute("data-reveal", "in");
});
