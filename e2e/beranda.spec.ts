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
