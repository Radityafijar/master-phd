import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/rbac";

function toCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [headers.join(","), ...rows.map((row) => headers.map((key) => escape(row[key])).join(","))].join(
    "\n",
  );
}

export async function GET(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const url = new URL(request.url);
  const format = url.searchParams.get("format") ?? "json";
  const entity = url.searchParams.get("entity") ?? "all";

  const data = {
    exportedAt: new Date().toISOString(),
    programs: await prisma.program.findMany({ include: { university: true } }),
    scholarships: await prisma.scholarship.findMany(),
    universities: await prisma.university.findMany(),
    applications: await prisma.application.findMany(),
    goals: await prisma.goal.findMany(),
    tasks: await prisma.task.findMany(),
    prepModules: await prisma.prepModule.findMany(),
    mockTests: await prisma.mockTest.findMany(),
    studySessions: await prisma.studySession.findMany(),
    supervisors: await prisma.supervisor.findMany(),
    documents: await prisma.document.findMany(),
    budgetItems: await prisma.budgetItem.findMany(),
  };

  if (format === "csv") {
    const rows =
      entity === "scholarships"
        ? data.scholarships
        : entity === "supervisors"
          ? data.supervisors
          : data.programs;
    return new NextResponse(toCsv(rows as Array<Record<string, unknown>>), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${entity}.csv"`,
      },
    });
  }

  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="grad-school-pm-export.json"',
    },
  });
}
