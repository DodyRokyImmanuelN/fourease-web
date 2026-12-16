import { test, expect } from "@playwright/test";

test("header menampilkan logo dan tombol Hubungi Kami", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await expect(header.getByRole("img", { name: "Fourease" })).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Hubungi Kami" }),
  ).toHaveAttribute("href", "/#kontak");
});
