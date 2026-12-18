import { expect, test } from "@playwright/test";

test("tombol WhatsApp mengarah ke wa.me dengan pesan pembuka", async ({
  page,
}) => {
  await page.goto("/");

  const button = page.getByRole("link", {
    name: "Chat WhatsApp dengan Fourease",
    includeHidden: true,
  });

  await expect(button).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/62\d+\?text=Halo%20Fourease/,
  );
  await expect(button).toHaveAttribute("target", "_blank");
});

test("tombol WhatsApp baru muncul setelah hero terlewati", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("link", {
    name: "Chat WhatsApp dengan Fourease",
    includeHidden: true,
  });

  await expect(button).toBeHidden();
  await page.locator("#layanan").scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 800);
  await expect(button).toBeVisible();
});

test("tombol WhatsApp langsung tampil di halaman layanan", async ({ page }) => {
  await page.goto("/layanan/sistem-internal");
  await expect(
    page.getByRole("link", { name: "Chat WhatsApp dengan Fourease" }),
  ).toBeVisible();
});
