import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const OUT_DIR = path.join(process.cwd(), "docs/design/screenshots");

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("owner@example.com");
  await page.getByLabel("Kata sandi").fill("owner-password");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL("/");
}

test.describe("design screenshots", () => {
  test.beforeAll(() => {
    mkdirSync(OUT_DIR, { recursive: true });
  });

  test("capture main pages", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Desktop screenshots only");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/login");
    await page.screenshot({
      path: path.join(OUT_DIR, "login.png"),
      fullPage: true,
    });

    await login(page);

    const pages: Array<{ path: string; file: string }> = [
      { path: "/", file: "dashboard.png" },
      { path: "/programs", file: "programs.png" },
      { path: "/scholarships", file: "scholarships.png" },
      { path: "/deadlines", file: "deadlines.png" },
      { path: "/calendar", file: "calendar.png" },
      { path: "/compare", file: "compare.png" },
      { path: "/goals", file: "goals.png" },
      { path: "/tasks/board", file: "kanban.png" },
      { path: "/applications", file: "applications.png" },
      { path: "/prep", file: "prep.png" },
      { path: "/supervisors", file: "supervisors.png" },
      { path: "/family", file: "family.png" },
      { path: "/review", file: "review.png" },
      { path: "/settings", file: "settings.png" },
    ];

    for (const item of pages) {
      await page.goto(item.path);
      await expect(page.getByRole("heading").first()).toBeVisible();
      await page.screenshot({
        path: path.join(OUT_DIR, item.file),
        fullPage: true,
      });
    }

    await page.goto("/programs");
    await page.getByRole("link", { name: "KAUST MS CS", exact: true }).click();
    await expect(page.getByRole("heading", { name: "KAUST MS CS" })).toBeVisible();
    await page.screenshot({
      path: path.join(OUT_DIR, "program-detail.png"),
      fullPage: true,
    });
  });

  test("capture mobile dashboard and programs", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile screenshots only");
    await login(page);
    await page.screenshot({
      path: path.join(OUT_DIR, "mobile-dashboard.png"),
      fullPage: true,
    });
    await page.goto("/programs");
    await page.screenshot({
      path: path.join(OUT_DIR, "mobile-programs.png"),
      fullPage: true,
    });
  });
});
