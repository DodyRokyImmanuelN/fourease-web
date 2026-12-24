import { expect, test } from "@playwright/test";

test("header menampilkan logo dan tombol Hubungi Kami", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await expect(header.getByRole("img", { name: "Fourease" })).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Hubungi Kami", includeHidden: true }),
  ).toHaveAttribute("href", "/#kontak");
});

test("menu HP bisa dibuka, dipakai, dan tertutup lagi", async ({ page }) => {
  await page.goto("/");
  test.skip(
    (page.viewportSize()?.width ?? 0) >= 768,
    "menu HP hanya tampil di layar kecil",
  );

  await page.getByRole("button", { name: "Buka menu" }).click();
  const menu = page.getByRole("navigation", { name: "Menu" });
  await expect(menu).toBeVisible();

  await menu.getByRole("link", { name: "FAQ" }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/#faq$/);
});

test("menu HP tertutup saat menekan Escape", async ({ page }) => {
  await page.goto("/");
  test.skip(
    (page.viewportSize()?.width ?? 0) >= 768,
    "menu HP hanya tampil di layar kecil",
  );

  await page.getByRole("button", { name: "Buka menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Menu" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Buka menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

test("menu HP tertutup saat menekan di luar menu", async ({ page }) => {
  await page.goto("/");
  test.skip(
    (page.viewportSize()?.width ?? 0) >= 768,
    "menu HP hanya tampil di layar kecil",
  );

  const menu = page.getByRole("navigation", { name: "Menu" });
  await page.getByRole("button", { name: "Buka menu" }).click();
  await expect(menu).toBeVisible();

  // Tekan tepat di bawah menu. Halaman tidak boleh berpindah.
  const box = (await menu.boundingBox())!;
  await page.mouse.click(box.width / 2, box.y + box.height + 20);
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});
