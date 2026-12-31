import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireUser } from "@/lib/rbac";
import { getDashboardData } from "@/lib/queries/dashboard";

export async function GET() {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) {
    return user;
  }

  return NextResponse.json(await getDashboardData());
}
