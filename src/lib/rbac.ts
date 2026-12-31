import type { Role } from "@prisma/client";
import type { SessionUser } from "@/lib/auth";

export function isOwner(user: SessionUser | null | undefined): boolean {
  return user?.role === "OWNER";
}

export function canMutate(role: Role | undefined): boolean {
  return role === "OWNER";
}

export function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbiddenResponse() {
  return Response.json({ error: "Forbidden" }, { status: 403 });
}

export function requireUser(user: SessionUser | null): SessionUser | Response {
  if (!user) {
    return unauthorizedResponse();
  }
  return user;
}

export function requireOwner(user: SessionUser | null): SessionUser | Response {
  const current = requireUser(user);
  if (current instanceof Response) {
    return current;
  }
  if (!canMutate(current.role)) {
    return forbiddenResponse();
  }
  return current;
}
