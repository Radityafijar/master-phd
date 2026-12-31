import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireUser } from "@/lib/rbac";
import {
  listScholarships,
  parseScholarshipFilters,
} from "@/lib/queries/scholarships";

export async function GET(request: Request) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) {
    return user;
  }

  const { searchParams } = new URL(request.url);
  const scholarships = await listScholarships(parseScholarshipFilters(searchParams));
  return NextResponse.json({ scholarships });
}
