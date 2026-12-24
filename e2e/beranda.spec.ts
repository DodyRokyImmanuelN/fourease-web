import { expect, test, type Page } from "@playwright/test";

/** Isi formulir sampai langkah kontak. */
async function fillUntilContact(page: Page) {
  const kontak = page.locator("#kontak");
  await kontak.getByRole("button", { name: "HRIS" }).click();
  await kontak
    .getByLabel("Berapa orang timnya")
    .fill("Tim 12 orang, absennya masih ditulis di buku.");
  await kontak.getByRole("button", { name: "Lanjut isi kontak" }).click();
  return kontak;
}

test("beranda terbuka dengan judul Fourease dan bahasa Indonesia", async ({
  page,
}) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Fourease/);
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
});

test("hero menampilkan judul dan tombol ke formulir", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "kebutuhan Anda",
  );
  await expect(
    page.getByRole("link", { name: "Konsultasi gratis" }),
  ).toHaveAttribute("href", "#kontak");
});

test("contoh kasir: barang yang ditekan menambah total dan mengurangi stok", async ({
  page,
}) => {
  await page.goto("/");
  const layanan = page.locator("#layanan");
  await layanan.getByRole("button", { name: /Kopi hitam/ }).click();
  await layanan.getByRole("button", { name: /Cappuccino/ }).click();
  await expect(layanan.getByRole("tabpanel")).toContainText("Rp 39.000");
  await expect(
    layanan.getByRole("button", { name: /Kopi hitam/ }),
  ).toContainText("Sisa 23");
});

test("semua contoh sistem bisa dibuka", async ({ page }) => {
  await page.goto("/");
  const layanan = page.locator("#layanan");
  for (const [tab, title] of [
    ["ERP", "Enterprise Resource Planning"],
    ["CRM", "Customer Relationship Management"],
    ["HRIS", "Human Resource Information System"],
    ["LMS", "Learning Management System"],
    ["Website", "Company Profile"],
    ["POS", "Point of Sale"],
  ]) {
    await layanan.getByRole("tab", { name: tab }).click();
    await expect(
      layanan.getByRole("heading", { level: 3, name: title }),
    ).toBeVisible();
  }
});

test("tombol di contoh sistem membuka formulir dengan pilihan yang sama", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#layanan").getByRole("tab", { name: "CRM" }).click();
  await page.getByRole("link", { name: "Mau yang seperti ini" }).click();

  const kontak = page.locator("#kontak");
  await expect(kontak).toBeInViewport();
  await expect(kontak.getByRole("button", { name: "CRM" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(kontak.locator('input[name="layanan"]')).toHaveValue("CRM");
});

test("section portofolio menautkan ke studi kasus", async ({ page }) => {
  await page.goto("/");
  await expect(
    page
      .locator("#portofolio")
      .getByRole("link", { name: "Lihat studi kasus" }),
  ).toHaveAttribute("href", "/portofolio/erp-gudang-ekspor-impor");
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

test("formulir: pilihan bisa diganti tanpa kehilangan cerita", async ({
  page,
}) => {
  await page.goto("/");
  const kontak = page.locator("#kontak");
  await kontak.getByRole("button", { name: "ERP" }).click();
  await kontak.locator("#cerita").fill("Masih dicatat di buku tulis.");
  await kontak.getByRole("button", { name: "HRIS" }).click();
  await expect(kontak.getByLabel("Berapa orang timnya")).toHaveValue(
    "Masih dicatat di buku tulis.",
  );
  await expect(kontak.locator('input[name="layanan"]')).toHaveValue("HRIS");
});

test("formulir menampilkan kesalahan jika isian belum lengkap", async ({
  page,
}) => {
  await page.goto("/");
  const kontak = page.locator("#kontak");
  await kontak.getByRole("button", { name: "HRIS" }).click();
  await kontak.getByRole("button", { name: "Lanjut isi kontak" }).click();
  await expect(kontak.getByText(/Ceritakan sedikit lagi/)).toBeVisible();

  await fillUntilContact(page);
  await kontak.getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(
    kontak.getByText("Isi nama Anda (minimal 2 huruf)"),
  ).toBeVisible();
  await expect(kontak.getByLabel("Nama", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
});

test("formulir terkirim jika isian lengkap", async ({ page }) => {
  await page.goto("/");
  const kontak = await fillUntilContact(page);
  await kontak.getByLabel("Nama", { exact: true }).fill("Budi Santoso");
  await kontak.getByLabel("WhatsApp atau email").fill("081234567890");
  await kontak.getByRole("checkbox").check();
  await kontak.getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(kontak.getByRole("status")).toContainText("Terima kasih, Budi");
});
