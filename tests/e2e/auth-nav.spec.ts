import { expect, test } from "@playwright/test";

async function login(
  page: import("@playwright/test").Page,
  email: string,
  password: string,
) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
}

async function openNavIfNeeded(page: import("@playwright/test").Page) {
  const hamburger = page.getByRole("button", { name: "Buka navigasi" });
  if (await hamburger.isVisible()) {
    await hamburger.click();
  }
}

function mainNav(page: import("@playwright/test").Page) {
  return page.getByRole("navigation", { name: "Navigasi utama" });
}

test("unauthenticated users are redirected to login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
});

test("owner can log in and see navigation", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  await openNavIfNeeded(page);
  await expect(mainNav(page).getByRole("link", { name: "Program", exact: true })).toBeVisible();
  await expect(mainNav(page).getByRole("link", { name: "Pengaturan" })).toBeVisible();
  await mainNav(page).getByRole("link", { name: "Program", exact: true }).click();
  await expect(page).toHaveURL("/programs");
  await openNavIfNeeded(page);
  await expect(mainNav(page).getByRole("link", { name: "Program", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("viewer can open settings for password change", async ({ page }) => {
  await login(page, "viewer@example.com", "viewer-password");
  await openNavIfNeeded(page);
  await expect(mainNav(page).getByRole("link", { name: "Pengaturan" })).toBeVisible();
  const closeNav = page.getByRole("complementary").getByRole("button", { name: "Tutup navigasi" });
  if (await closeNav.isVisible()) {
    await closeNav.click();
  }
  await page.getByRole("button", { name: "Menu pengguna" }).click();
  await expect(page.getByRole("menu").getByText("viewer@example.com")).toBeVisible();
  await expect(page.getByRole("menu").getByRole("link", { name: "Pengaturan" })).toBeVisible();
});

test("mobile hamburger opens overlay navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "owner@example.com", "owner-password");
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  await mainNav(page).getByRole("link", { name: "Beasiswa" }).click();
  await expect(page).toHaveURL("/scholarships");
});
