import { describe, expect, it } from "vitest";
import {
  canTransition,
  isTerminalStage,
  stageChangeError,
} from "@/lib/application-stages";

describe("application stages", () => {
  it("allows the preparing to ready-to-submit step", () => {
    expect(canTransition("PREPARING", "READY_TO_SUBMIT")).toBe(true);
    expect(stageChangeError("PREPARING", "READY_TO_SUBMIT")).toBeNull();
  });

  it("treats accepted as terminal", () => {
    expect(isTerminalStage("ACCEPTED")).toBe(true);
    expect(stageChangeError("ACCEPTED", "REJECTED")).toBe(
      "Cannot change stage from terminal state",
    );
  });

  it("rejects skipping ahead", () => {
    expect(stageChangeError("RESEARCHING", "SUBMITTED")).toBe(
      "Invalid stage transition",
    );
  });
});
