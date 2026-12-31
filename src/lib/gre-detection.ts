export type GreStatus = "required" | "optional" | null;

export type GreRequirementLike = {
  requirement?: string | null;
  text?: string | null;
};

function requirementText(item: GreRequirementLike | string): string {
  if (typeof item === "string") {
    return item;
  }
  return item.requirement ?? item.text ?? "";
}

export function detectGreStatusFromText(text: string): GreStatus {
  const value = text.toLowerCase();
  if (!value.includes("gre")) {
    return null;
  }
  if (
    value.includes("gre not required") ||
    value.includes("no gre") ||
    value.includes("gre tidak") ||
    (value.includes("gre") && value.includes("tidak wajib"))
  ) {
    return null;
  }
  if (
    value.includes("gre optional") ||
    value.includes("gre recommended") ||
    value.includes("gre opsional") ||
    value.includes("dapat memperkuat")
  ) {
    return "optional";
  }
  if (
    value.includes("gre required") ||
    value.includes("gre wajib") ||
    value.includes("wajib") ||
    /\brequired\b/.test(value)
  ) {
    return "required";
  }
  return "optional";
}

export function detectGreStatus(
  requirements: Array<GreRequirementLike | string>,
  extraText?: string | null,
): GreStatus {
  const texts = [
    ...requirements.map(requirementText),
    extraText ?? "",
  ].filter(Boolean);

  let sawOptional = false;
  for (const text of texts) {
    const status = detectGreStatusFromText(text);
    if (status === "required") {
      return "required";
    }
    if (status === "optional") {
      sawOptional = true;
    }
    const lower = text.toLowerCase();
    if (
      lower.includes("gre not required") ||
      lower.includes("no gre") ||
      lower.includes("gre tidak wajib")
    ) {
      return null;
    }
  }
  return sawOptional ? "optional" : null;
}

export function extractGreMinimumScore(texts: Array<string | null | undefined>): string | null {
  for (const text of texts) {
    if (!text) continue;
    const match = text.match(/(\d{3}(?:\.\d+)?)/);
    if (match && text.toLowerCase().includes("gre")) {
      return match[1] ?? null;
    }
    const quant = text.match(/quant(?:itative)?\s*(?:minimal|minimum|min)?\s*(\d{3})/i);
    if (quant?.[1]) {
      return quant[1];
    }
  }
  return null;
}

export function greBadgeLabel(status: GreStatus): string | null {
  if (status === "required") return "GRE Required";
  if (status === "optional") return "GRE Optional";
  return null;
}

export function matchesGreFilter(status: GreStatus, filter?: string): boolean {
  if (!filter) {
    return true;
  }
  if (filter === "none" || filter === "no-gre" || filter === "No GRE Required") {
    return status !== "required";
  }
  if (filter === "required") {
    return status === "required";
  }
  if (filter === "optional") {
    return status === "optional";
  }
  return true;
}
