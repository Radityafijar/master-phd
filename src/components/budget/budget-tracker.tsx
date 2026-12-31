"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { BudgetItem, type BudgetItemData } from "@/components/budget/budget-item";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  BUDGET_CATEGORIES,
  budgetCategoryLabel,
  budgetTotals,
  formatIdr,
} from "@/lib/budget";

export function BudgetTracker({
  items,
  canMutate,
}: {
  items: BudgetItemData[];
  canMutate: boolean;
}) {
  const router = useRouter();
  const totals = budgetTotals(items);
  const [category, setCategory] = useState<(typeof BUDGET_CATEGORIES)[number]>("VISA");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/internal/budget", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        description,
        amount: Number(amount),
      }),
    });
    if (!response.ok) {
      setError("Gagal menambah item budget");
      return;
    }
    setDescription("");
    setAmount("");
    router.refresh();
  }

  return (
    <Card data-testid="budget-tracker">
      <h2 className="font-semibold">Budget tracking</h2>
      <p className="mt-2 text-sm font-medium" data-testid="budget-total">
        Total: {formatIdr(totals.total)}
      </p>
      <ul className="mt-2 space-y-1 text-sm" data-testid="budget-subtotals">
        {totals.byCategory.map((row) => (
          <li key={row.category}>
            {row.label}: {formatIdr(row.total)}
          </li>
        ))}
      </ul>
      {canMutate ? (
        <form onSubmit={onSubmit} className="mt-4 grid gap-3 md:grid-cols-4">
          <label className="block text-sm">
            Kategori
            <select
              aria-label="Kategori budget"
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as (typeof BUDGET_CATEGORIES)[number])
              }
            >
              {BUDGET_CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {value} ({budgetCategoryLabel(value)})
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm md:col-span-2">
            Deskripsi
            <Input
              className="mt-1"
              aria-label="Deskripsi budget"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm">
            Jumlah (IDR)
            <Input
              className="mt-1"
              aria-label="Jumlah budget"
              type="number"
              min={0}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </label>
          {error ? <p className="text-sm text-rose-600 md:col-span-4">{error}</p> : null}
          <Button type="submit">Tambah item</Button>
        </form>
      ) : null}
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">Belum ada item budget.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <BudgetItem key={item.id} item={item} canMutate={canMutate} />
          ))}
        </ul>
      )}
    </Card>
  );
}
