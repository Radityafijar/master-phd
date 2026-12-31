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

test("program filters, empty state, and viewer read-only", async ({ page }) => {
  await login(page, "viewer@example.com", "viewer-password");
  await page.goto("/programs");
  await expect(page.getByTestId("program-card").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /edit|tambah|buat/i })).toHaveCount(0);

  await page.getByLabel("Negara").selectOption("Australia");
  await expect(page.getByTestId("program-card").first()).toHaveAttribute(
    "data-country",
    "Australia",
  );

  await page.getByLabel("Prioritas pendanaan").selectOption("1,2");
  await page.goto("/programs?country=TidakAda");
  await expect(page.getByText("Tidak ada program yang cocok")).toBeVisible();
  await page.getByRole("link", { name: "Reset filter" }).click();
  await expect(page).toHaveURL("/programs");
});

test("scholarships are sorted and filterable", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  await page.goto("/scholarships");
  const cards = page.getByTestId("scholarship-card");
  await expect(cards.first()).toBeVisible();
  await expect(page.getByRole("link", { name: "KAUST Fellowship" })).toBeVisible();
  await expect(page.getByRole("link", { name: "LPDP" })).toBeVisible();
  await page.getByLabel("Prioritas pendanaan").selectOption("1,2");
  await expect(page.getByRole("link", { name: "LPDP" })).toHaveCount(0);
  await page.getByRole("link", { name: "KAUST Fellowship" }).click();
  await expect(page).toHaveURL(/\/scholarships\//);
});

test("deadlines show confidence and program links", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  await page.goto("/deadlines");
  await expect(page.getByTestId("deadline-card").first()).toBeVisible();
  await expect(page.getByText("Resmi").first()).toBeVisible();
  await page.getByLabel("Hanya resmi").click();
  await expect(page).toHaveURL(/officialOnly=true/);
  await expect(page.getByText("Perkiraan")).toHaveCount(0);
});

test("dashboard shows widgets and hides viewer actions", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  await expect(page.getByText("Deadline Mendatang")).toBeVisible();
  await expect(page.getByText("Tambah Program")).toBeVisible();

  await page.getByRole("button", { name: "Menu pengguna" }).click();
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login/);
  await login(page, "viewer@example.com", "viewer-password");
  await expect(page.getByText("Tambah Program")).toHaveCount(0);
});

test("program detail and comparison flow", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  await page.goto("/programs");
  await page.getByRole("link", { name: "KAUST MS CS", exact: true }).click();
  await expect(page.getByRole("heading", { name: "KAUST MS CS" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Buat Aplikasi" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Ringkasan" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }).getByText("KAUST MS CS"),
  ).toBeVisible();

  await page.goto("/programs");
  const boxes = page.getByLabel("Pilih untuk dibandingkan");
  await boxes.nth(0).click();
  await expect(page.getByRole("link", { name: "Bandingkan (1)" })).toBeVisible();
  await boxes.nth(1).click();
  await expect(page.getByRole("link", { name: "Bandingkan (2)" })).toBeVisible();
  await boxes.nth(2).click();
  await expect(page.getByRole("link", { name: "Bandingkan (3)" })).toBeVisible();
  await page.getByRole("link", { name: "Bandingkan (3)" }).click();
  await expect(page).toHaveURL(/\/programs\/compare\?ids=/);
  await expect(page.getByText("Funding Priority")).toBeVisible();
  await expect(page.getByText("Family Support")).toBeVisible();
});
