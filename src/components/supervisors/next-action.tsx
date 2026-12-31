"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NextAction({
  supervisorId,
  value,
  canMutate,
}: {
  supervisorId: string;
  value: string | null;
  canMutate: boolean;
}) {
  const router = useRouter();
  const [nextAction, setNextAction] = useState(value ?? "");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await fetch(`/api/internal/supervisors/${supervisorId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nextAction: nextAction || null }),
    });
    router.refresh();
  }

  if (!canMutate) {
    return value ? <p className="text-sm text-slate-600">Next: {value}</p> : null;
  }

  return (
    <form onSubmit={onSubmit} className="mt-2 flex gap-2">
      <Input
        value={nextAction}
        onChange={(event) => setNextAction(event.target.value)}
        placeholder="Next action"
        aria-label="Next action"
      />
      <Button type="submit" variant="secondary">
        Simpan
      </Button>
    </form>
  );
}
