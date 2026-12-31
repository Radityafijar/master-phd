import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireUser } from "@/lib/rbac";
import { listPrograms, parseProgramFilters } from "@/lib/queries/programs";

export async function GET(request: Request) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) {
    return user;
  }

  const { searchParams } = new URL(request.url);
  const programs = await listPrograms(parseProgramFilters(searchParams));
  return NextResponse.json({ programs });
}
