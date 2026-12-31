import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireUser } from "@/lib/rbac";
import { listDeadlines, parseDeadlineFilters } from "@/lib/queries/deadlines";

export async function GET(request: Request) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) {
    return user;
  }

  const { searchParams } = new URL(request.url);
  const deadlines = await listDeadlines(parseDeadlineFilters(searchParams));
  return NextResponse.json({ deadlines });
}
