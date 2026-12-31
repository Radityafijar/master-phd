import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireOwner } from "@/lib/rbac";
import { approveReviewItem, rejectReviewItem } from "@/lib/review-actions";

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const body = (await request.json().catch(() => null)) as {
    ids?: string[];
    action?: "approve" | "reject";
    note?: string;
    force?: boolean;
  } | null;
  if (!body?.ids?.length || !body.action) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const results = [];
  for (const id of body.ids) {
    const result =
      body.action === "approve"
        ? await approveReviewItem({ id, userId: user.id, force: body.force })
        : await rejectReviewItem({ id, userId: user.id, note: body.note ?? "" });
    results.push({ id, status: result.status, body: result.body });
  }
  return NextResponse.json({ results });
}
