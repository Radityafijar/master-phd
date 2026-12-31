export const BUDGET_CATEGORIES = [
  "VISA",
  "FLIGHT",
  "HOUSING_DEPOSIT",
  "INSURANCE",
  "TEST_FEES",
  "APPLICATION_FEES",
  "RELOCATION",
  "OTHER",
] as const;

export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number];

export const BUDGET_CATEGORY_LABELS: Record<string, string> = {
  VISA: "Visa & Immigration",
  FLIGHT: "Flights",
  HOUSING_DEPOSIT: "Housing Deposit",
  INSURANCE: "Insurance",
  TEST_FEES: "Test Fees",
  APPLICATION_FEES: "Application Fees",
  RELOCATION: "Relocation",
  OTHER: "Other",
  "Tes & Sertifikasi": "Tes & Sertifikasi",
  Dokumen: "Dokumen",
};

export function budgetCategoryLabel(category: string): string {
  return BUDGET_CATEGORY_LABELS[category] ?? category;
}

export function formatIdr(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}

export function budgetTotals(
  items: Array<{ category: string; estimatedIdr: number }>,
): { total: number; byCategory: Array<{ category: string; label: string; total: number }> } {
  const totals = new Map<string, number>();
  let total = 0;
  for (const item of items) {
    total += item.estimatedIdr;
    totals.set(item.category, (totals.get(item.category) ?? 0) + item.estimatedIdr);
  }
  return {
    total,
    byCategory: [...totals.entries()]
      .map(([category, categoryTotal]) => ({
        category,
        label: budgetCategoryLabel(category),
        total: categoryTotal,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, "id")),
  };
}
