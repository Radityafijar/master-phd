"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PREP_MODULE_TYPES, PREP_TYPE_LABELS } from "@/lib/prep-meta";

export function PrepModuleForm() {
  const router = useRouter();
  const [type, setType] = useState<(typeof PREP_MODULE_TYPES)[number]>("IELTS");
  const [title, setTitle] = useState("");
  const [targetScore, setTargetScore] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/internal/prep-modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        title,
        targetScore: targetScore || null,
        targetDate: targetDate || null,
      }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Gagal membuat modul");
      return;
    }
    setTitle("");
    setTargetScore("");
    setTargetDate("");
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
      data-testid="prep-module-form"
    >
      <h2 className="font-semibold">Buat modul persiapan</h2>
      <label className="block text-sm">
        Tipe
        <select
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
          value={type}
          onChange={(event) => setType(event.target.value as typeof type)}
          aria-label="Tipe"
        >
          {PREP_MODULE_TYPES.map((item) => (
            <option key={item} value={item}>
              {item} — {PREP_TYPE_LABELS[item]}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Judul
        <Input
          className="mt-1"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm">
          Target skor
          <Input
            className="mt-1"
            value={targetScore}
            onChange={(event) => setTargetScore(event.target.value)}
          />
        </label>
        <label className="block text-sm">
          Tanggal target
          <Input
            className="mt-1"
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
          />
        </label>
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <Button type="submit">Simpan modul</Button>
    </form>
  );
}
