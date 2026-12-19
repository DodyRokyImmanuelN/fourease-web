import { expect, test } from "@playwright/test";

const pages = [
  {
    path: "/kebijakan-privasi",
    title: "Kebijakan Privasi",
    sections: 14,
  },
  {
    path: "/syarat-ketentuan",
    title: "Syarat & Ketentuan",
    sections: 14,
  },
];

for (const legal of pages) {
  test(`halaman ${legal.title} terbuka dan lengkap`, async ({ page }) => {
    const response = await page.goto(legal.path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(`${legal.title} | Fourease`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      legal.title,
    );
    await expect(page.getByText(/^Terakhir diperbarui:/)).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(
      legal.sections,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`${legal.path}$`),
    );
    await expect(
      page.getByRole("main").locator('a[href^="mailto:"]').first(),
    ).toBeVisible();
  });

  test(`footer menautkan ke ${legal.title}`, async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("contentinfo")
      .getByRole("link", { name: legal.title })
      .click();
    await expect(page).toHaveURL(new RegExp(`${legal.path}$`));
  });
}

test("kedua halaman saling menautkan", async ({ page }) => {
  await page.goto("/kebijakan-privasi");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Syarat & Ketentuan" })
    .click();
  await expect(page).toHaveURL(/\/syarat-ketentuan$/);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Kebijakan Privasi" })
    .click();
  await expect(page).toHaveURL(/\/kebijakan-privasi$/);
});
