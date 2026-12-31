import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { requireUser } from "@/lib/rbac";
import { getProgramById } from "@/lib/queries/programs";
import { jsonError } from "@/lib/api";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) {
    return user;
  }

  const { id } = await context.params;
  const program = await getProgramById(id);
  if (!program) {
    return jsonError("Program not found", 404);
  }

  return NextResponse.json({ program });
}
