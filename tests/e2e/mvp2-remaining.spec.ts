import { expect, test, type Page } from "@playwright/test";

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
}

test("kanban filters persist in the URL and clear", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  await page.goto("/tasks/board");
  await expect(page.getByTestId("kanban-filters")).toBeVisible();
  const goal = page.getByLabel("Filter goal");
  const options = await goal.locator("option").allTextContents();
  if (options.length > 1) {
    await goal.selectOption({ index: 1 });
    await expect(page).toHaveURL(/goal=/);
    await page.goto("/tasks");
    await page.goto(page.url().includes("goal=") ? "/tasks/board" : page.url());
    await page.goBack();
  }
  await page.goto("/tasks/board?priority=P1");
  await expect(page.getByLabel("Filter goal")).toBeVisible();
  await expect(page).toHaveURL(/priority=P1/);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL("/tasks/board");
});

test("owner can add a dependency and see the blocked indicator", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  const stamp = Date.now();
  const blocker = `Blocker ${stamp}`;
  const blocked = `Blocked ${stamp}`;
  await page.goto("/tasks");
  await page.getByLabel("Judul", { exact: true }).fill(blocker);
  await page.getByRole("button", { name: "Simpan tugas" }).click();
  await expect(page.getByTestId("task-card").filter({ hasText: blocker })).toBeVisible();

  await page.getByLabel("Judul", { exact: true }).fill(blocked);
  await page.getByLabel("Bergantung pada").selectOption({ label: blocker });
  await page.getByRole("button", { name: "Simpan tugas" }).click();
  const card = page.getByTestId("task-card").filter({ hasText: blocked });
  await expect(card.getByTestId("blocked-by")).toHaveText(`Blocked by: ${blocker}`);

  await page.goto("/tasks/board");
  await expect(
    page.getByTestId("kanban-card").filter({ hasText: blocked }).getByTestId("blocked-indicator"),
  ).toBeVisible();

  await page.goto("/tasks");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("heading", { name: blocked }).locator("xpath=ancestor::*[@data-testid='task-card']").getByRole("button", { name: "Hapus" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("heading", { name: blocker }).locator("xpath=ancestor::*[@data-testid='task-card']").getByRole("button", { name: "Hapus" }).click();
});

test("timeline renders bars, zoom, and unscheduled tasks", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  const stamp = Date.now();
  const titled = `Gantt ${stamp}`;
  const loose = `Unscheduled ${stamp}`;
  await page.goto("/tasks");
  await page.getByLabel("Judul", { exact: true }).fill(titled);
  await page.getByLabel("Tanggal mulai").fill("2027-01-05");
  await page.getByLabel("Jatuh tempo").fill("2027-01-12");
  await page.getByRole("button", { name: "Simpan tugas" }).click();
  await expect(page.getByTestId("task-card").filter({ hasText: titled })).toBeVisible();
  await page.getByLabel("Judul", { exact: true }).fill(loose);
  await page.getByRole("button", { name: "Simpan tugas" }).click();
  await expect(page.getByTestId("task-card").filter({ hasText: loose })).toBeVisible();

  await page.goto("/tasks/timeline");
  await expect(page.getByTestId("gantt-scroll")).toBeVisible();
  await expect(page.getByTestId("today-marker")).toBeVisible();
  await expect(page.getByTestId("gantt-bar").filter({ hasText: titled })).toBeVisible();
  await page.getByRole("button", { name: "Zoom In" }).click();
  await expect(page.getByTestId("gantt-range")).toHaveText("1 bulan ke depan");
  await page.getByRole("button", { name: "Zoom Out" }).click();
  await expect(page.getByTestId("gantt-range")).toHaveText("6 bulan ke depan");
  await expect(page.getByRole("heading", { name: "Unscheduled" })).toBeVisible();
  await expect(page.getByRole("link", { name: loose })).toBeVisible();
  await page.getByTestId("gantt-bar").filter({ hasText: titled }).click();
  await expect(page.getByRole("heading", { name: titled })).toBeVisible();

  await page.goto("/tasks");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("heading", { name: titled }).locator("xpath=ancestor::*[@data-testid='task-card']").getByRole("button", { name: "Hapus" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("heading", { name: loose }).locator("xpath=ancestor::*[@data-testid='task-card']").getByRole("button", { name: "Hapus" }).click();
});

test("deadline suggestion, badge, unlink, and related tasks", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  const title = `Deadline link ${Date.now()}`;
  await page.goto("/tasks");
  await page.getByLabel("Judul", { exact: true }).fill(title);
  await page.getByLabel("Deadline").selectOption({ index: 1 });
  await expect(
    page.getByRole("button", { name: /Set due date to \d{4}-\d{2}-\d{2} \(day before deadline\)\?/ }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Set due date to \d{4}-\d{2}-\d{2} \(day before deadline\)\?/ })
    .click();
  await expect(page.getByLabel("Jatuh tempo")).not.toHaveValue("");
  const deadlineTitle = await page.getByLabel("Deadline").locator("option").nth(1).textContent();
  await page.getByRole("button", { name: "Simpan tugas" }).click();
  const card = page.getByTestId("task-card").filter({ hasText: title });
  await expect(card.getByText(/📅/)).toBeVisible();

  await page.goto("/deadlines");
  await page.getByRole("link", { name: deadlineTitle ?? "", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Related Tasks" })).toBeVisible();
  await expect(page.getByText(title)).toBeVisible();

  await page.goto("/tasks");
  await card.getByRole("button", { name: "Edit" }).click();
  await card.getByLabel("Deadline tugas").selectOption("");
  await card.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(card.getByText(/📅/)).toHaveCount(0);

  await page.goto("/deadlines");
  await page.getByRole("link", { name: deadlineTitle ?? "", exact: true }).first().click();
  await expect(page.getByText(title)).toHaveCount(0);

  await page.goto("/tasks");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByTestId("task-card").filter({ hasText: title }).getByRole("button", { name: "Hapus" }).click();
});

test("document workflow, overdue badge, and status filter", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  const name = `Workflow ${Date.now()}`;
  await page.goto("/documents");
  await page.getByLabel("Nama").fill(name);
  await page.getByLabel("Kategori").selectOption("SOP");
  await page.getByLabel("Target").fill("2020-01-01");
  await page.getByRole("button", { name: "Simpan dokumen" }).click();
  const card = page.getByTestId("document-card").filter({ hasText: name });
  await expect(card.getByTestId("overdue-badge")).toHaveText("Overdue");
  await card.getByLabel("Status").selectOption("DRAFT_READY");
  await expect(card.getByRole("button", { name: "Mark Submitted" })).toBeVisible();
  await card.getByRole("button", { name: "Mark Submitted" }).click();
  await expect(card.getByTestId("document-status-badge")).toHaveText("Submitted");
  await page.getByLabel("Filter status").selectOption("SUBMITTED");
  await expect(page.getByTestId("document-card").filter({ hasText: name })).toBeVisible();
  await expect(page.getByText(/complete \(\d+%\)/)).toBeVisible();

  await page.goto("/documents");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByTestId("document-card").filter({ hasText: name }).getByRole("button", { name: "Hapus" }).click();
});

test("owner can edit budget and family matrix is visible", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  const description = `Visa fee ${Date.now()}`;
  await page.goto("/family");
  await expect(page.getByTestId("budget-tracker")).toBeVisible();
  await expect(page.getByTestId("budget-total")).toContainText("Total:");
  await page.getByLabel("Kategori budget").selectOption("VISA");
  await page.getByLabel("Deskripsi budget").fill(description);
  await page.getByLabel("Jumlah budget").fill("1500000");
  await page.getByRole("button", { name: "Tambah item" }).click();
  const item = page.getByTestId("budget-item").filter({ hasText: description });
  await expect(item).toBeVisible();
  await expect(page.getByText("Visa & Immigration:")).toBeVisible();
  await item.getByRole("button", { name: "Edit" }).click();
  const editing = page.locator(`[data-testid="budget-item"][data-budget-name="${description}"]`);
  await editing.locator("input").first().fill(`${description} edited`);
  await editing.getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByTestId("budget-item").filter({ hasText: `${description} edited` })).toBeVisible();

  await expect(page.getByTestId("family-matrix")).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Country" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Dependent Visa" })).toBeVisible();
  await page.getByLabel("Hanya negara shortlisted").check();
  await page.getByTestId("family-row").first().locator("button").first().click();

  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByTestId("budget-item")
    .filter({ hasText: `${description} edited` })
    .getByRole("button", { name: "Hapus" })
    .click();
});

test("viewer cannot edit budget or advance an application", async ({ page, request }) => {
  await login(page, "viewer@example.com", "viewer-password");
  await page.goto("/family");
  await expect(page.getByTestId("budget-tracker")).toBeVisible();
  await expect(page.getByRole("button", { name: "Tambah item" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Edit" })).toHaveCount(0);

  const listed = await request.get("/api/internal/applications");
  const body = await listed.json();
  const applicationId = body.applications?.[0]?.id as string | undefined;
  if (applicationId) {
    await page.goto(`/applications/${applicationId}`);
    await expect(page.getByRole("button", { name: "Edit" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Advance Stage" })).toHaveCount(0);
    await expect(page.getByTestId("stage-history")).toBeVisible();
  }
});
