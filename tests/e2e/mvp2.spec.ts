import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("owner@example.com");
  await page.getByLabel("Kata sandi").fill("owner-password");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
}

test("owner can create a goal, complete a milestone, and track an application", async ({
  page,
}) => {
  await login(page);
  const stamp = Date.now();
  const goalTitle = `E2E Goal ${stamp}`;

  await page.goto("/goals");
  await page.getByLabel("Judul", { exact: true }).fill(goalTitle);
  await page.getByLabel("Tanggal target").fill("2027-03-21");
  await page.getByRole("button", { name: "Simpan goal" }).click();
  const goalCard = page.getByTestId("goal-card").filter({ hasText: goalTitle });
  await expect(goalCard.getByRole("heading", { name: goalTitle })).toBeVisible();
  await expect(goalCard.getByText("0/0 milestones (0%)")).toBeVisible();

  await goalCard.getByLabel("Judul milestone").fill(`SOP ${stamp}`);
  await goalCard.getByRole("button", { name: "Tambah milestone" }).click();
  await expect(goalCard.getByText(`SOP ${stamp}`)).toBeVisible();
  await expect(goalCard.getByText("0/1 milestones (0%)")).toBeVisible();
  await goalCard.getByRole("button", { name: "Tandai selesai" }).first().click();
  await expect(goalCard.getByText("1/1 milestones (100%)")).toBeVisible();

  await page.goto("/programs");
  await page.getByRole("link", { name: "KAUST MS CS", exact: true }).click();
  await page.getByRole("link", { name: "Buat Aplikasi" }).click();
  await expect(page).toHaveURL(/\/applications\?programId=/);
  await page.getByLabel("Rencana pendanaan").fill("Fellowship");
  await page.getByRole("button", { name: "Simpan aplikasi" }).click();
  await expect(page.getByRole("heading", { name: "KAUST MS CS" })).toBeVisible();
  await expect(page.getByText("Riset", { exact: true })).toBeVisible();
  await page.getByLabel("Tahap berikutnya").selectOption("SHORTLISTED");
  await page.getByLabel("Catatan tahap").fill("Masuk shortlist");
  await page.getByRole("button", { name: "Advance Stage" }).click();
  await expect(page.getByText("Shortlist", { exact: true })).toBeVisible();
  await expect(page.getByText("Masuk shortlist")).toBeVisible();
});
