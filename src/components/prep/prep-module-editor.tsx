"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toDateInputValue } from "@/lib/dates";

export function PrepModuleEditor({
  module,
}: {
  module: {
    id: string;
    title: string;
    targetScore: string | null;
    targetDate: Date | string | null;
    status: string;
  };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(module.title);
  const [targetScore, setTargetScore] = useState(module.targetScore ?? "");
  const [targetDate, setTargetDate] = useState(toDateInputValue(module.targetDate));
  const [status, setStatus] = useState(module.status);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch(`/api/internal/prep-modules/${module.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        targetScore: targetScore || null,
        targetDate: targetDate || null,
        status,
      }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Gagal memperbarui modul");
      return;
    }
    router.refresh();
  }

  async function remove() {
    const response = await fetch(`/api/internal/prep-modules/${module.id}`, { method: "DELETE" });
    if (response.ok) {
      router.push("/prep");
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-4">
      <label className="block text-sm md:col-span-2">
        Judul
        <Input className="mt-1" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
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
      <label className="block text-sm">
        Status
        <select
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="NOT_STARTED">NOT_STARTED</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="PAUSED">PAUSED</option>
        </select>
      </label>
      {error ? <p className="text-sm text-rose-600 md:col-span-4">{error}</p> : null}
      <div className="flex gap-2 md:col-span-4">
        <Button type="submit">Simpan perubahan</Button>
        <Button type="button" variant="danger" onClick={remove}>
          Hapus modul
        </Button>
      </div>
    </form>
  );
}
