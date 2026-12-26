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

test("tautan WhatsApp di beranda ada di dekat formulir", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.locator("#kontak").getByRole("link", { name: /chat WhatsApp/ }),
  ).toHaveAttribute("href", /^https:\/\/wa\.me\/62\d+\?text=/);
});

for (const path of ["/", "/layanan/sistem-internal"]) {
  test(`tombol WhatsApp melayang tampil di ${path}`, async ({ page }) => {
    // Kotak cookie sudah dijawab, karena tombol baru tampil setelah itu.
    await page.addInitScript(() =>
      localStorage.setItem("fourease-cookie", "rejected"),
    );
    await page.goto(path);
    await expect(
      page.getByRole("link", { name: "Chat WhatsApp dengan Fourease" }),
    ).toBeVisible();
  });
}
