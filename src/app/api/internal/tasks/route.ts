import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireOwner, requireUser } from "@/lib/rbac";

export async function GET() {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) {
    return user;
  }

  return NextResponse.json({ tasks: [] });
}

export async function POST() {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) {
    return user;
  }

  return NextResponse.json(
    { error: "Task mutations are not available in MVP 1" },
    { status: 501 },
  );
}
