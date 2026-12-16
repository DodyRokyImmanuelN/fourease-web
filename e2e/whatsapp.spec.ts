import { expect, test } from "@playwright/test";

test("tombol WhatsApp tampil dan mengarah ke wa.me dengan pesan pembuka", async ({
  page,
}) => {
  await page.goto("/");

  const button = page.getByRole("link", {
    name: "Chat WhatsApp dengan Fourease",
  });

  await expect(button).toBeVisible();
  await expect(button).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/62\d+\?text=Halo%20Fourease/,
  );
  await expect(button).toHaveAttribute("target", "_blank");
});
