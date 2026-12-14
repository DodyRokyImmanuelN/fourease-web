import { expect, test } from "@playwright/test";

test("beranda terbuka dengan judul Fourease dan bahasa Indonesia", async ({
  page,
}) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Fourease/);
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
});
