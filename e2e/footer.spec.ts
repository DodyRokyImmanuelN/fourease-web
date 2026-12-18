import { expect, test } from "@playwright/test";

test("footer menampilkan link penting dan hak cipta", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("img", { name: "Fourease" })).toHaveCount(1);
  await expect(
    footer.getByRole("link", { name: "Sistem Internal" }),
  ).toHaveAttribute("href", "/layanan/sistem-internal");
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Fourease`);
});
