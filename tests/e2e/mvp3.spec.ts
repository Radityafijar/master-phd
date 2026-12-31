import { expect, test } from "@playwright/test";

async function login(
  page: import("@playwright/test").Page,
  email = "owner@example.com",
  password = "owner-password",
) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
}

test("owner can manage prep modules, sessions, mock tests, and weekly hours", async ({
  page,
}) => {
  await login(page);
  const stamp = Date.now();
  const title = `IELTS E2E ${stamp}`;

  await page.goto("/prep");
  await expect(page.getByTestId("this-week-card").getByText("This Week")).toBeVisible();
  await page.getByLabel("Tipe").selectOption("IELTS");
  await page.getByLabel("Judul").fill(title);
  await page.getByLabel("Target skor").fill("7.0");
  await page.getByLabel("Tanggal target").fill("2027-03-15");
  await page.getByRole("button", { name: "Simpan modul" }).click();
  const card = page.getByTestId("prep-module-card").filter({ hasText: title });
  await expect(card).toBeVisible();
  await expect(card.getByText("0/8")).toBeVisible();
  await card.getByRole("button", { name: "Quick Log" }).click();
  await expect(page.getByTestId("quick-log-modal")).toBeVisible();
  await page.getByLabel("Durasi (menit)").fill("90");
  await page.getByLabel("Fokus").selectOption("Listening");
  await page.getByRole("button", { name: "Log Session" }).click();
  await expect(page.getByTestId("quick-log-modal")).toHaveCount(0);

  await card.getByRole("link", { name: title }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByText("Record your first mock test to see trends")).toBeVisible();
  await page.getByLabel("Register for IELTS test date").check();
  await expect(page.getByText("1/8 (12%)")).toBeVisible();
  await page.getByRole("button", { name: "Log Session" }).click();
  await expect(page.getByLabel("Tanggal/waktu")).toBeVisible();
  await expect(page.getByLabel("Fokus").locator("option")).toHaveText([
    "Reading",
    "Writing",
    "Listening",
    "Speaking",
    "Vocabulary",
    "General",
  ]);
  await page.getByTestId("study-session-form").getByLabel("Durasi (menit)").fill("60");
  await page.getByTestId("study-session-form").getByLabel("Fokus").selectOption("Reading");
  await page.getByTestId("study-session-form").getByLabel("Catatan").fill("Reading drill with long notes that should truncate in the history list after eighty characters of text.");
  await page.getByTestId("study-session-form").getByRole("button", { name: "Log Session" }).click();
  await expect(page.getByTestId("session-history").getByText(/menit · Reading/)).toBeVisible();

  await page.getByTestId("mock-test-form").getByLabel("Overall").fill("6.5");
  await page.getByTestId("mock-test-form").getByLabel("Listening").fill("7");
  await page.getByTestId("mock-test-form").getByLabel("Reading").fill("6.5");
  await page.getByTestId("mock-test-form").getByLabel("Writing").fill("6");
  await page.getByTestId("mock-test-form").getByLabel("Speaking").fill("6.5");
  await page.getByRole("button", { name: "Catat tryout" }).click();
  await expect(page.getByTestId("mock-test-history").getByText("Overall 6.5")).toBeVisible();
  await expect(page.getByTestId("score-trend")).toBeVisible();
  await page.getByRole("button", { name: "Show Sections" }).click();
  await expect(page.getByText("Target: 7.0")).toBeVisible();
  await page.locator('[aria-label="Score trend chart"] circle').first().hover();
  await expect(page.getByTestId("score-tooltip")).toContainText("overall");

  await page.goto("/prep");
  await expect(card.getByText("Latest: 6.5 / Target: 7.0")).toBeVisible();
  await expect(card.getByText(/h this week/)).toBeVisible();
  await page.getByRole("button", { name: "Weekly History" }).click();
  await expect(page.getByTestId("weekly-history")).toBeVisible();

  await page.goto("/");
  await expect(page.getByTestId("study-this-week")).toBeVisible();
  await expect(page.getByTestId("weekly-mini-chart")).toBeVisible();
  await expect(page.getByTestId("mini-score-chart")).toBeVisible();
  await expect(page.getByTestId("gre-dashboard-note")).toBeVisible();
});

test("owner can create a supervisor and advance outreach", async ({ page }) => {
  await login(page);
  const stamp = Date.now();
  const name = `Prof. Jane Smith ${stamp}`;

  await page.goto("/supervisors");
  await page.getByLabel("Nama").fill(name);
  await page.getByLabel("Universitas").selectOption({ label: "KAUST" });
  await page.getByLabel("Departemen").fill("Computer Science");
  await page.getByLabel("Bidang riset").fill("Machine Learning, NLP");
  await page.getByLabel("Email").fill("jane.smith@kaust.edu.sa");
  await page.getByLabel("Profile URL").fill("https://kaust.edu.sa/faculty/jane-smith");
  await page.getByLabel("Research Fit").fill("Research aligns with my ML interests");
  await page.getByRole("button", { name: "Tambah supervisor" }).click();

  const card = page.getByTestId("supervisor-card").filter({ hasText: name });
  await expect(card.getByText("Not Contacted")).toBeVisible();
  await expect(card.getByRole("link", { name: "Profil" })).toHaveAttribute("target", "_blank");
  await card.getByRole("button", { name: "Mark Email Sent" }).click();
  await expect(card.getByText("Email Sent")).toBeVisible();
  await card.getByLabel("Next action").fill("Follow up if no response by Jan 15");
  await card.getByRole("button", { name: "Simpan" }).click();
  await expect(card.getByText("Follow up if no response by Jan 15")).toBeVisible();

  await page.getByLabel("Status").selectOption("Contacted");
  await expect(page.getByTestId("supervisor-card").filter({ hasText: name })).toBeVisible();

  await page.getByRole("link", { name: name }).click();
  await expect(page.getByRole("heading", { name: "Research Fit" })).toBeVisible();
  await expect(
    page.getByRole("paragraph").filter({ hasText: "Research aligns with my ML interests" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "KAUST" })).toBeVisible();

  await page.goto("/supervisors/pipeline");
  await expect(page.getByTestId("supervisor-pipeline")).toBeVisible();
  await expect(page.getByTestId("pipeline-card").filter({ hasText: name })).toBeVisible();
});

test("GRE mock form shows section scores", async ({ page }) => {
  await login(page);
  const title = `GRE E2E ${Date.now()}`;
  await page.goto("/prep");
  await page.getByLabel("Tipe").selectOption("GRE");
  await page.getByLabel("Judul").fill(title);
  await page.getByRole("button", { name: "Simpan modul" }).click();
  await page.getByRole("link", { name: title }).click();
  await expect(page.getByLabel("Overall (opsional)")).toBeVisible();
  await expect(page.getByLabel("Verbal (130-170)")).toBeVisible();
  await expect(page.getByLabel("Quant (130-170)")).toBeVisible();
  await expect(page.getByLabel("AWA (0-6)")).toBeVisible();
  await page.getByRole("button", { name: "Log Session" }).click();
  await expect(page.getByLabel("Fokus").locator("option")).toHaveText([
    "Verbal",
    "Quant",
    "AWA",
    "Vocabulary",
    "General",
  ]);
});

test("programs show GRE badges and filter", async ({ page }) => {
  await login(page, "viewer@example.com", "viewer-password");
  await page.goto("/programs");
  await expect(
    page.getByTestId("program-card").filter({ hasText: "Khalifa University PhD" }).getByText("GRE Required"),
  ).toBeVisible();
  await expect(
    page.getByTestId("program-card").filter({ hasText: "KAUST MS CS" }).getByText("GRE Optional"),
  ).toBeVisible();
  await page.getByLabel("GRE").selectOption("none");
  await expect(page.getByText("Khalifa University PhD")).toHaveCount(0);
  await page.goto("/programs");
  await page.getByRole("link", { name: "Khalifa University PhD", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Khalifa University PhD" })).toBeVisible();
  await expect(page.locator("span").filter({ hasText: /^GRE Required$/ })).toBeVisible();
  await expect(page.getByText("Minimum GRE: 150")).toBeVisible();
});

test("viewer cannot open owner-only prep pages", async ({ page }) => {
  await login(page, "viewer@example.com", "viewer-password");
  await page.goto("/prep");
  await expect(page).toHaveURL("/");
  await page.goto("/supervisors");
  await expect(page).toHaveURL("/");
  await page.goto("/");
  await expect(page.getByTestId("study-this-week")).toBeVisible();
  await expect(page.getByTestId("gre-dashboard-note")).toBeVisible();
});
