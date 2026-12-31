import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireOwner } from "@/lib/rbac";
import { rejectReviewItem } from "@/lib/review-actions";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { note?: string };
  const result = await rejectReviewItem({
    id,
    userId: user.id,
    note: body.note ?? "",
  });
  return NextResponse.json(result.body, { status: result.status });
}
