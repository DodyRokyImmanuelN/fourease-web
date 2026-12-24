import { expect, test } from "@playwright/test";

test("header menampilkan logo dan tombol Konsultasi", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await expect(header.getByRole("img", { name: "Fourease" })).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Konsultasi", includeHidden: true }),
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

test("tautan menu ke bagian halaman tetap berfungsi saat ditekan lagi", async ({
  page,
}) => {
  await page.goto("/");
  const isMobile = (page.viewportSize()?.width ?? 0) < 1024;
  const section = page.locator("#layanan");

  async function openSection() {
    if (isMobile) await page.getByRole("button", { name: "Buka menu" }).click();
    await page
      .getByRole("navigation", {
        name: isMobile ? "Menu" : "Navigasi utama",
        exact: true,
      })
      .getByRole("link", { name: "Layanan" })
      .click();
  }

  await openSection();
  await expect(section).toBeInViewport();
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await expect(section).not.toBeInViewport();

  await openSection();
  await expect(section).toBeInViewport();
});

test("pindah antar halaman dari menu selalu berhenti di tempat yang benar", async ({
  page,
}) => {
  await page.goto("/");
  const isMobile = (page.viewportSize()?.width ?? 0) < 1024;

  async function open(name: string) {
    if (isMobile) await page.getByRole("button", { name: "Buka menu" }).click();
    await page
      .getByRole("navigation", {
        name: isMobile ? "Menu" : "Navigasi utama",
        exact: true,
      })
      .getByRole("link", { name })
      .click();
  }
  const toBottom = () =>
    page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
  const scrollY = () => page.evaluate(() => window.scrollY);
  const faqTop = () =>
    page
      .locator("#faq")
      .filter({ visible: true })
      .evaluate((element) => element.getBoundingClientRect().top);

  for (let round = 0; round < 2; round++) {
    await open("Artikel");
    await expect(page).toHaveURL(/\/artikel$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Artikel" }),
    ).toBeInViewport();
    await expect.poll(scrollY).toBe(0);
    await toBottom();

    await open("FAQ");
    await expect(page).toHaveURL(/#faq$/);
    await expect.poll(faqTop).toBeLessThan(200);
    await expect.poll(faqTop).toBeGreaterThanOrEqual(0);
    await toBottom();
    await open("FAQ");
    await expect.poll(faqTop).toBeGreaterThanOrEqual(0);
    await toBottom();
  }
});
