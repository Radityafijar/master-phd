"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function JobForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [targetType, setTargetType] = useState("program");
  const [targetKey, setTargetKey] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/internal/research-jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, instructions, targetType, targetKey }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Gagal membuat job");
      return;
    }
    setTitle("");
    setInstructions("");
    setTargetKey("");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">Buat research job</h2>
      <label className="block text-sm">
        Judul
        <Input className="mt-1" value={title} onChange={(event) => setTitle(event.target.value)} required />
      </label>
      <label className="block text-sm">
        Instruksi
        <textarea
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          value={instructions}
          onChange={(event) => setInstructions(event.target.value)}
          required
        />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm">
          Target type
          <Input className="mt-1" value={targetType} onChange={(event) => setTargetType(event.target.value)} />
        </label>
        <label className="block text-sm">
          Target key
          <Input className="mt-1" value={targetKey} onChange={(event) => setTargetKey(event.target.value)} />
        </label>
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <Button type="submit">Simpan job</Button>
    </form>
  );
}
