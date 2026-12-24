import { expect, test } from "@playwright/test";

test("formulir konsultasi: persetujuan menautkan Kebijakan Privasi", async ({
  page,
}) => {
  await page.goto("/");
  const link = page
    .locator("#kontak form")
    .getByRole("link", { name: "Kebijakan Privasi", includeHidden: true });
  await expect(link).toHaveAttribute("href", "/kebijakan-privasi");
  await expect(link).toHaveAttribute("target", "_blank");
});

test("formulir konsultasi: ID kiriman unik dan tetap sama saat dikirim ulang", async ({
  page,
}) => {
  await page.goto("/");
  const form = page.locator("#kontak form");
  const id = form.locator('input[name="kirimanId"]');
  await expect(id).toHaveValue(/^[0-9a-f-]{36}$/);
  const before = await id.inputValue();

  await form.getByRole("button", { name: "Belum tahu" }).click();
  await form.locator("#cerita").fill("Catatan toko masih berantakan.");
  await form.getByRole("button", { name: "Lanjut isi kontak" }).click();
  await form.getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(
    page.getByText("Periksa kembali isian yang ditandai."),
  ).toBeVisible();

  expect(await id.inputValue()).toBe(before);
  await expect(form.locator("#cerita")).toHaveValue(
    "Catatan toko masih berantakan.",
  );
});
