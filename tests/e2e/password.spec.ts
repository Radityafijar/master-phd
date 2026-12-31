import { expect, test } from "@playwright/test";

test("owner can see the change-password form in settings", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("owner@example.com");
  await page.getByLabel("Kata sandi").fill("owner-password");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Ubah kata sandi" })).toBeVisible();
  await expect(page.getByLabel("Kata sandi saat ini")).toBeVisible();
  await expect(page.getByLabel("Kata sandi baru", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Konfirmasi kata sandi baru")).toBeVisible();
});
