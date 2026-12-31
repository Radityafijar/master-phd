import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("owner@example.com");
  await page.getByLabel("Kata sandi").fill("owner-password");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
}

test("owner can open settings, jobs, review, and audit", async ({ page }) => {
  await login(page);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Pengaturan" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Workers" })).toBeVisible();

  await page.goto("/research-jobs");
  await expect(page.getByRole("heading", { name: "Research Jobs" })).toBeVisible();
  const title = `E2E research job ${Date.now()}`;
  await page.getByLabel("Judul").fill(title);
  await page.getByLabel("Instruksi").fill("Check official pages");
  await page.getByRole("button", { name: "Simpan job" }).click();
  await expect(page.getByRole("link", { name: title })).toBeVisible();

  await page.goto("/review");
  await expect(page.getByRole("heading", { name: "Review Queue" })).toBeVisible();
  await page.goto("/audit");
  await expect(page.getByRole("heading", { name: "Audit Log" })).toBeVisible();
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { name: "Kalender Deadline" })).toBeVisible();
  await page.goto("/deadlines");
  await expect(page.getByRole("heading", { name: "Deadline", exact: true })).toBeVisible();
});

test("viewer cannot open owner-only worker pages", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("viewer@example.com");
  await page.getByLabel("Kata sandi").fill("viewer-password");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Pengaturan" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ubah kata sandi" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Workers" })).toHaveCount(0);
  await page.goto("/review");
  await expect(page).toHaveURL("/");
});
