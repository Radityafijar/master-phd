import { expect, test, type Locator, type Page } from "@playwright/test";

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
}

async function dragHandleToColumn(page: Page, handle: Locator, column: Locator) {
  await handle.scrollIntoViewIfNeeded();
  const start = await handle.boundingBox();
  if (!start) {
    throw new Error("Missing drag handle");
  }
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(350);
  await column.evaluate((node) => {
    node.scrollIntoView({ block: "start", inline: "nearest" });
  });
  const end = await column.boundingBox();
  if (!end) {
    throw new Error("Missing drop column");
  }
  const viewport = page.viewportSize();
  const x = end.x + Math.min(48, Math.max(16, end.width / 2));
  const y = Math.min(
    Math.max(end.y + 28, 72),
    (viewport?.height ?? 800) - 96,
  );
  await page.mouse.move(x, y, { steps: 20 });
  await page.mouse.up();
}

test("owner can drag a task across kanban columns and create from a column", async ({
  page,
}) => {
  await login(page, "owner@example.com", "owner-password");
  const title = `Kanban E2E ${Date.now()}`;
  await page.goto("/tasks/board");
  await expect(page.getByTestId("kanban-column-BACKLOG")).toBeVisible();
  await expect(page.getByTestId("kanban-column-TODO")).toBeVisible();
  await expect(page.getByTestId("kanban-column-IN_PROGRESS")).toBeVisible();
  await expect(page.getByTestId("kanban-column-REVIEW")).toBeVisible();
  await expect(page.getByTestId("kanban-column-DONE")).toBeVisible();

  await page.getByTestId("kanban-column-TODO").getByRole("button", { name: "+ Tambah" }).click();
  await page.getByLabel("Judul", { exact: true }).fill(title);
  await expect(page.getByLabel("Status tugas")).toHaveValue("TODO");
  await page.getByRole("button", { name: "Simpan tugas" }).click();
  await expect(page.getByTestId("kanban-column-TODO").getByText(title)).toBeVisible();

  const card = page.getByTestId("kanban-card").filter({ hasText: title });
  await dragHandleToColumn(
    page,
    card.getByTestId("drag-handle"),
    page.getByTestId("kanban-column-IN_PROGRESS"),
  );
  await expect(page.getByTestId("kanban-column-IN_PROGRESS").getByText(title)).toBeVisible();

  await page.goto("/tasks");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByTestId("task-card").filter({ hasText: title }).getByRole("button", { name: "Hapus" }).click();
  await expect(page.getByTestId("task-card").filter({ hasText: title })).toHaveCount(0);
});

test("failed kanban move rolls the card back", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  const title = `Kanban Rollback ${Date.now()}`;
  await page.goto("/tasks/board");
  await page.getByTestId("kanban-column-TODO").getByRole("button", { name: "+ Tambah" }).click();
  await page.getByLabel("Judul", { exact: true }).fill(title);
  await page.getByRole("button", { name: "Simpan tugas" }).click();
  await expect(page.getByTestId("kanban-column-TODO").getByText(title)).toBeVisible();

  await page.route("**/api/internal/tasks/reorder", (route) =>
    route.fulfill({ status: 500, body: JSON.stringify({ error: "fail" }) }),
  );
  await page.goto("/tasks/board");
  const card = page.getByTestId("kanban-card").filter({ hasText: title });
  await dragHandleToColumn(
    page,
    card.getByTestId("drag-handle"),
    page.getByTestId("kanban-column-IN_PROGRESS"),
  );
  await expect(page.getByText("Gagal memindahkan tugas. Kartu dikembalikan.")).toBeVisible();
  await expect(page.getByTestId("kanban-column-TODO").getByText(title)).toBeVisible();

  await page.unroute("**/api/internal/tasks/reorder");
  await page.goto("/tasks");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByTestId("task-card").filter({ hasText: title }).getByRole("button", { name: "Hapus" }).click();
  await expect(page.getByTestId("task-card").filter({ hasText: title })).toHaveCount(0);
});

test("pipeline shows stage columns and owner can advance a card", async ({ page }) => {
  await login(page, "owner@example.com", "owner-password");
  await page.goto("/programs");
  await page.getByRole("link", { name: "KAUST MS CS", exact: true }).click();
  await page.getByRole("link", { name: "Buat Aplikasi" }).click();
  await expect(page).toHaveURL(/\/applications\?programId=/);
  const funding = `Pipeline e2e ${Date.now()}`;
  await page.getByLabel("Rencana pendanaan").fill(funding);
  await page.getByRole("button", { name: "Simpan aplikasi" }).click();
  await expect(page.getByRole("heading", { name: "KAUST MS CS" })).toBeVisible();
  const applicationPath = new URL(page.url()).pathname;

  await page.goto("/applications");
  await expect(page.getByTestId("pipeline-column-RESEARCHING")).toBeVisible();
  await expect(page.getByTestId("pipeline-column-SHORTLISTED")).toBeVisible();
  await expect(page.getByTestId("pipeline-column-PREPARING")).toBeVisible();
  await expect(page.getByTestId("pipeline-column-READY_TO_SUBMIT")).toBeVisible();
  await expect(page.getByTestId("pipeline-column-SUBMITTED")).toBeVisible();
  await expect(page.getByTestId("pipeline-column-INTERVIEW")).toBeVisible();
  await expect(page.getByTestId("pipeline-column-OUTCOME")).toBeVisible();

  const card = page
    .getByTestId("pipeline-column-RESEARCHING")
    .getByTestId("application-card")
    .filter({ hasText: funding });
  await expect(card).toBeVisible();
  await expect(card.getByRole("link", { name: "KAUST MS CS" })).toBeVisible();
  const shortlisted = page.getByTestId("pipeline-column-SHORTLISTED");
  const stageSaved = page.waitForResponse(
    (response) =>
      response.url().includes("/api/internal/applications/") &&
      response.request().method() === "PATCH",
  );
  await dragHandleToColumn(page, card.getByTestId("drag-handle"), shortlisted);
  expect((await stageSaved).ok()).toBeTruthy();
  await expect(shortlisted.getByText(funding)).toBeVisible();

  await page.goto(applicationPath);
  await expect(page.getByText("Riset → Shortlist")).toBeVisible();
  await expect(page.getByLabel("Tahap berikutnya")).toHaveValue("PREPARING");

  const deleted = await page.request.delete(`/api/internal${applicationPath}`);
  expect(deleted.ok()).toBeTruthy();
});

test("owner can manage documents and dashboard shows verified progress", async ({
  page,
}) => {
  await login(page, "owner@example.com", "owner-password");
  const name = `SOP Checklist ${Date.now()}`;
  await page.goto("/documents");
  await page.getByLabel("Nama").fill(name);
  await page.getByLabel("Kategori").selectOption("SOP");
  await page.getByLabel("Target").fill("2027-01-10");
  await page.getByRole("button", { name: "Simpan dokumen" }).click();
  const card = page.getByTestId("document-card").filter({ hasText: name });
  await expect(card).toBeVisible();
  await card.getByLabel("Status").selectOption("VERIFIED");
  await expect(card.getByLabel("Status")).toHaveValue("VERIFIED");
  await expect(card.locator("p").filter({ hasText: "Terverifikasi" })).toBeVisible();
  await card.getByLabel("Tautan berkas").fill("https://drive.google.com/file/d/e2e-sop");
  await card.getByLabel("Tautan berkas").blur();
  await expect(card.getByRole("link", { name: "https://drive.google.com/file/d/e2e-sop" })).toBeVisible();

  await page.goto("/");
  await expect(page.getByText(/documents complete/)).toBeVisible();

  await page.goto("/documents");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByTestId("document-card").filter({ hasText: name }).getByRole("button", { name: "Hapus" }).click();
  await expect(page.getByTestId("document-card").filter({ hasText: name })).toHaveCount(0);
});

test("viewer can open kanban and pipeline without drag handles", async ({ page }) => {
  await login(page, "viewer@example.com", "viewer-password");
  await page.goto("/tasks/board");
  await expect(page.getByRole("heading", { name: "Kanban Tugas" })).toBeVisible();
  await expect(page.getByTestId("drag-handle")).toHaveCount(0);
  await page.goto("/applications");
  await expect(page.getByRole("heading", { name: "Pipeline Aplikasi" })).toBeVisible();
  await expect(page.getByRole("button", { name: "+ Aplikasi" })).toHaveCount(0);
  await expect(page.getByTestId("drag-handle")).toHaveCount(0);
});
