"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BUDGET_CATEGORIES,
  budgetCategoryLabel,
  formatIdr,
} from "@/lib/budget";

export type BudgetItemData = {
  id: string;
  name: string;
  category: string;
  estimatedIdr: number;
};

export function BudgetItem({
  item,
  canMutate,
}: {
  item: BudgetItemData;
  canMutate: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [description, setDescription] = useState(item.name);
  const [amount, setAmount] = useState(String(item.estimatedIdr));
  const [category, setCategory] = useState(item.category);

  async function save() {
    await fetch(`/api/internal/budget/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description,
        amount: Number(amount),
        category,
      }),
    });
    setEditing(false);
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Hapus item budget ini?")) return;
    await fetch(`/api/internal/budget/${item.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <li
      className="rounded-lg border border-slate-100 p-3"
      data-testid="budget-item"
      data-budget-name={item.name}
    >
      {editing ? (
        <div className="space-y-2">
          <Input value={description} onChange={(event) => setDescription(event.target.value)} />
          <Input
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <select
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {BUDGET_CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {value} ({budgetCategoryLabel(value)})
              </option>
            ))}
            {!BUDGET_CATEGORIES.includes(category as (typeof BUDGET_CATEGORIES)[number]) ? (
              <option value={category}>{category}</option>
            ) : null}
          </select>
          <Button onClick={save}>Simpan</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>
            {item.name} · {budgetCategoryLabel(item.category)} · {formatIdr(item.estimatedIdr)}
          </span>
          {canMutate ? (
            <span className="flex gap-2">
              <Button variant="secondary" onClick={() => setEditing(true)}>
                Edit
              </Button>
              <Button variant="danger" onClick={remove}>
                Hapus
              </Button>
            </span>
          ) : null}
        </div>
      )}
    </li>
  );
}
