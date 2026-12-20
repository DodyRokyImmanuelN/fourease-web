import { expect, test } from "@playwright/test";

test("formulir konsultasi: persetujuan menautkan Kebijakan Privasi dan setiap kiriman punya ID unik", async ({
  page,
}) => {
  await page.goto("/");
  const form = page.locator("form").filter({
    has: page.getByRole("button", { name: /Kirim Permintaan Konsultasi/ }),
  });

  const link = form.getByRole("link", { name: "Kebijakan Privasi" });
  await expect(link).toHaveAttribute("href", "/kebijakan-privasi");
  await expect(link).toHaveAttribute("target", "_blank");

  await expect(form.locator('input[name="kirimanId"]')).toHaveValue(/.+/);
  const id = await form.locator('input[name="kirimanId"]').inputValue();
  expect(id).toMatch(/^[0-9a-f-]{36}$/);
});

test("formulir konsultasi: isian salah tetap memakai ID kiriman yang sama", async ({
  page,
}) => {
  await page.goto("/");
  const form = page.locator("form").filter({
    has: page.getByRole("button", { name: /Kirim Permintaan Konsultasi/ }),
  });
  await expect(form.locator('input[name="kirimanId"]')).toHaveValue(/.+/);
  const before = await form.locator('input[name="kirimanId"]').inputValue();

  await form
    .getByRole("button", { name: /Kirim Permintaan Konsultasi/ })
    .click();
  await expect(
    page.getByText("Periksa kembali isian yang ditandai."),
  ).toBeVisible();

  expect(await form.locator('input[name="kirimanId"]').inputValue()).toBe(
    before,
  );
});
