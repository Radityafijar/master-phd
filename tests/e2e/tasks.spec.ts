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

test("owner can create a task and see priority badges", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  const title = `E2E Task ${Date.now()}`;
  await page.goto("/tasks");
  await expect(page.getByRole("heading", { name: "Daftar Tugas" })).toBeVisible();
  await page.getByLabel("Judul", { exact: true }).fill(title);
  await page.getByLabel("Prioritas").selectOption("P1");
  await page.getByLabel("Jatuh tempo").fill("2027-01-05");
  await page.getByLabel("Deadline").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Simpan tugas" }).click();
  const card = page.getByTestId("task-card").filter({ hasText: title });
  await expect(card).toBeVisible();
  await expect(card.getByText("P1 · Kritis")).toBeVisible();
  await card.getByLabel("Ubah status").selectOption("IN_PROGRESS");
  await expect(card.getByTestId("status-badge")).toHaveText("In Progress");

  const deadlineTitle = await page.getByLabel("Deadline").locator("option").nth(1).textContent();
  await page.goto("/deadlines");
  await page.getByRole("link", { name: deadlineTitle ?? "", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Related Tasks" })).toBeVisible();
  await expect(page.getByText(title)).toBeVisible();

  await page.goto("/tasks/board");
  await expect(page.getByText(title)).toBeVisible();

  await page.goto("/tasks");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByTestId("task-card").filter({ hasText: title }).getByRole("button", { name: "Hapus" }).click();
  await expect(page.getByTestId("task-card").filter({ hasText: title })).toHaveCount(0);
});

test("viewer can read tasks but cannot mutate them", async ({ page }) => {
  await login(page, "viewer@example.com", "viewer-password");
  await page.goto("/tasks");
  await expect(page.getByRole("heading", { name: "Daftar Tugas" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Simpan tugas" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Hapus" })).toHaveCount(0);
  await page.goto("/tasks/board");
  await expect(page.getByRole("heading", { name: "Kanban Tugas" })).toBeVisible();
  await expect(page.getByTestId("drag-handle")).toHaveCount(0);
});
