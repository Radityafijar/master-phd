import { beforeAll, describe, expect, it } from "vitest";

const BASE = process.env.APP_URL ?? "http://localhost:3000";

async function login(email: string, password: string) {
  const response = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return response.headers.get("set-cookie")?.split(";")[0] ?? "";
}

describe("feature HTTP APIs", () => {
  let cookie = "";

  beforeAll(async () => {
    cookie = await login("owner@example.com", "owner-password");
  });

  it("filters programs through the internal API", async () => {
    const response = await fetch(
      `${BASE}/api/internal/programs?country=Australia&fundingPriority=2`,
      { headers: { cookie } },
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.programs.length).toBeGreaterThan(0);
    expect(
      body.programs.every(
        (program: { university: { country: string }; fundingPriority: number }) =>
          program.university.country === "Australia" && program.fundingPriority === 2,
      ),
    ).toBe(true);
  });

  it("returns scholarships sorted by funding priority", async () => {
    const response = await fetch(`${BASE}/api/internal/scholarships`, {
      headers: { cookie },
    });
    const body = await response.json();
    const priorities = body.scholarships.map(
      (item: { fundingPriority: number }) => item.fundingPriority,
    );
    expect(priorities).toEqual([...priorities].sort((a: number, b: number) => a - b));
  });

  it("filters deadlines by official confidence", async () => {
    const response = await fetch(
      `${BASE}/api/internal/deadlines?officialOnly=true`,
      { headers: { cookie } },
    );
    const body = await response.json();
    expect(
      body.deadlines.every(
        (item: { confidence: string }) => item.confidence === "HIGH_OFFICIAL",
      ),
    ).toBe(true);
  });

  it("returns dashboard aggregates", async () => {
    const response = await fetch(`${BASE}/api/internal/dashboard`, {
      headers: { cookie },
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.deadlines)).toBe(true);
  });

  it("returns program detail by external key", async () => {
    const response = await fetch(`${BASE}/api/internal/programs/PRG-KAUST-MS-CS`, {
      headers: { cookie },
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.program.name).toBe("KAUST MS CS");
  });
});
