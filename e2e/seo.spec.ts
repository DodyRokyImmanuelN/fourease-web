import { expect, test } from "@playwright/test";

test("beranda punya deskripsi, canonical, dan data terstruktur", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(
    "Fourease | Jasa Pembuatan Website, Aplikasi & Sistem Internal",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /software house/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /^https?:\/\/[^/]+\/?$/,
  );

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .first()
    .textContent();
  expect(JSON.parse(jsonLd ?? "{}")["@type"]).toBe("ProfessionalService");
});

test("halaman layanan punya canonical dan breadcrumb terstruktur", async ({
  page,
}) => {
  await page.goto("/layanan/sistem-internal");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/layanan\/sistem-internal$/,
  );
  const scripts = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const types = scripts.map((text) => JSON.parse(text)["@type"]);
  expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "Service"]));
});

test("robots.txt dan sitemap.xml tersedia", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("sitemap.xml");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain("/layanan/sistem-internal");
});
