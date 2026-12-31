import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  generateSessionToken,
  hashSessionToken,
  sessionCookieOptions,
} from "@/lib/session-token";
import { canMutate } from "@/lib/rbac";

describe("password hashing", () => {
  it("hashes with argon2id and verifies", async () => {
    const hash = await hashPassword("mypassword");
    expect(hash).not.toBe("mypassword");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    await expect(verifyPassword(hash, "mypassword")).resolves.toBe(true);
    await expect(verifyPassword(hash, "wrong")).resolves.toBe(false);
  });
});

describe("session tokens", () => {
  it("generates unique tokens and stable hashes", () => {
    const first = generateSessionToken();
    const second = generateSessionToken();
    expect(first).not.toBe(second);
    expect(hashSessionToken(first)).toBe(hashSessionToken(first));
    expect(hashSessionToken(first)).not.toBe(first);
  });

  it("sets HttpOnly, SameSite=Lax cookies", () => {
    const options = sessionCookieOptions(new Date(Date.now() + 1000));
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe("lax");
  });

  it("sets Secure cookies when COOKIE_SECURE=true", () => {
    const previous = process.env.COOKIE_SECURE;
    process.env.COOKIE_SECURE = "true";
    const options = sessionCookieOptions(new Date(Date.now() + 1000));
    expect(options.secure).toBe(true);
    process.env.COOKIE_SECURE = previous;
  });
});

describe("rbac", () => {
  it("allows mutations only for OWNER", () => {
    expect(canMutate("OWNER")).toBe(true);
    expect(canMutate("VIEWER")).toBe(false);
  });
});
