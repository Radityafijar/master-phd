import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret } from "@/lib/encryption";
import { computeDiff } from "@/lib/diff";
import { signWorkerRequest, verifyWorkerSignature } from "@/lib/hmac";
import { generateWorkerKeyId } from "@/lib/worker-auth";

describe("worker crypto helpers", () => {
  it("round-trips encrypted secrets", () => {
    const encrypted = encryptSecret("super-secret");
    expect(encrypted).not.toContain("super-secret");
    expect(decryptSecret(encrypted)).toBe("super-secret");
  });

  it("signs and verifies the canonical worker payload", () => {
    const signature = signWorkerRequest(
      "secret",
      "POST",
      "/api/worker/ingest",
      "1800000000",
      "nonce-1",
      '{"ok":true}',
    );
    expect(signature.startsWith("v1=")).toBe(true);
    expect(verifyWorkerSignature("secret", signature, signature)).toBe(true);
    expect(verifyWorkerSignature("secret", signature, "v1=deadbeef")).toBe(false);
  });

  it("generates wk_ key ids", () => {
    expect(generateWorkerKeyId()).toMatch(/^wk_[a-z0-9]{24}$/);
  });

  it("computes field diffs", () => {
    const rows = computeDiff({ stipend: "$30,000" }, { stipend: "$35,000" });
    expect(rows[0]?.changed).toBe(true);
  });
});
