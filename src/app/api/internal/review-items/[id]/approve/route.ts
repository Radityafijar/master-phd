import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireOwner } from "@/lib/rbac";
import { approveReviewItem } from "@/lib/review-actions";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    proposedData?: Record<string, unknown>;
    force?: boolean;
  };
  const result = await approveReviewItem({
    id,
    userId: user.id,
    proposedData: body.proposedData,
    force: body.force,
  });
  return NextResponse.json(result.body, { status: result.status });
}
