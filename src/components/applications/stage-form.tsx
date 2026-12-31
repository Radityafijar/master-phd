"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { ApplicationStage } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { STAGE_LABELS, allowedNextStages } from "@/lib/application-stages";

export function StageForm({
  applicationId,
  stage,
}: {
  applicationId: string;
  stage: ApplicationStage;
}) {
  const router = useRouter();
  const options = allowedNextStages(stage);
  const [nextStage, setNextStage] = useState<ApplicationStage | "">(options[0] ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!nextStage) return;
    setError(null);
    const response = await fetch(`/api/internal/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: nextStage, stageNote: note || null }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Gagal mengubah tahap");
      return;
    }
    setNote("");
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Hapus aplikasi ini?")) return;
    const response = await fetch(`/api/internal/applications/${applicationId}`, {
      method: "DELETE",
    });
    if (response.ok) {
      router.push("/applications");
      router.refresh();
    }
  }

  if (options.length === 0) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-600">Tahap ini sudah final.</p>
        <Button variant="danger" onClick={remove}>
          Hapus aplikasi
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block text-sm">
        Tahap berikutnya
        <select
          className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
          value={nextStage}
          onChange={(event) => setNextStage(event.target.value as ApplicationStage)}
        >
          {options.map((item) => (
            <option key={item} value={item}>
              {STAGE_LABELS[item]}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Catatan tahap
        <textarea
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Opsional"
        />
      </label>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Advance Stage</Button>
        <Button variant="danger" onClick={remove}>
          Hapus aplikasi
        </Button>
      </div>
    </form>
  );
}
