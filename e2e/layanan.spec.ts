import { expect, test } from "@playwright/test";

test("halaman sistem internal terbuka dan lengkap", async ({ page }) => {
  const response = await page.goto("/layanan/sistem-internal");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Sistem Internal untuk Usaha | Fourease");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "satu sistem",
  );

  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(
    breadcrumb.getByRole("link", { name: "Beranda" }),
  ).toHaveAttribute("href", "/");

  await expect(
    page.locator("#modul").getByRole("heading", { level: 3 }),
  ).toHaveCount(6);
});

test("kartu Sistem Internal di beranda membuka halaman layanan", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("#layanan")
    .getByRole("link", { name: /Sistem Internal/ })
    .click();
  await expect(page).toHaveURL(/\/layanan\/sistem-internal$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "satu sistem",
  );
});
