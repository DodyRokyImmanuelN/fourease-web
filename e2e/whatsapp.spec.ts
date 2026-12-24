import { expect, test } from "@playwright/test";

test("tombol WhatsApp mengarah ke wa.me dengan pesan pembuka", async ({
  page,
}) => {
  await page.goto("/layanan/sistem-internal");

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

test("di beranda tombol melayang tidak tampil, tautan WhatsApp ada di formulir", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", {
      name: "Chat WhatsApp dengan Fourease",
      includeHidden: true,
    }),
  ).toBeHidden();
  await expect(
    page.locator("#kontak").getByRole("link", { name: /chat WhatsApp/ }),
  ).toHaveAttribute("href", /^https:\/\/wa\.me\/62\d+\?text=/);
});

test("tombol WhatsApp langsung tampil di halaman layanan", async ({ page }) => {
  await page.goto("/layanan/sistem-internal");
  await expect(
    page.getByRole("link", { name: "Chat WhatsApp dengan Fourease" }),
  ).toBeVisible();
});
