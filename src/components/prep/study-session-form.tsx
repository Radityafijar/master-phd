"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { focusOptionsForType } from "@/lib/study-focus";

function toLocalInputValue(date = new Date()) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function StudySessionForm({
  prepModuleId,
  moduleType,
  compact = false,
  session,
  onDone,
}: {
  prepModuleId: string;
  moduleType: string;
  compact?: boolean;
  session?: {
    id: string;
    startedAt: string;
    durationMin: number;
    focus: string | null;
    notes: string | null;
  };
  onDone?: () => void;
}) {
  const router = useRouter();
  const options = useMemo(() => focusOptionsForType(moduleType), [moduleType]);
  const [startedAt, setStartedAt] = useState(
    session ? toLocalInputValue(new Date(session.startedAt)) : toLocalInputValue(),
  );
  const [durationMin, setDurationMin] = useState(String(session?.durationMin ?? 60));
  const [focus, setFocus] = useState(session?.focus ?? options[0] ?? "General");
  const [notes, setNotes] = useState(session?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const payload = {
      prepModuleId,
      startedAt: new Date(startedAt).toISOString(),
      durationMin: Number(durationMin),
      focus,
      notes: notes || null,
    };
    const response = await fetch(
      session ? `/api/internal/study-sessions/${session.id}` : "/api/internal/study-sessions",
      {
        method: session ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(session ? { durationMin: payload.durationMin, focus, notes: payload.notes, startedAt: payload.startedAt } : payload),
      },
    );
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Gagal menyimpan sesi");
      return;
    }
    onDone?.();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" data-testid="study-session-form">
      {compact ? null : (
        <label className="block text-sm">
          Tanggal/waktu
          <Input
            className="mt-1"
            type="datetime-local"
            value={startedAt}
            onChange={(event) => setStartedAt(event.target.value)}
            required
          />
        </label>
      )}
      <label className="block text-sm">
        Durasi (menit)
        <Input
          className="mt-1"
          type="number"
          min={1}
          value={durationMin}
          onChange={(event) => setDurationMin(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm">
        Fokus
        <select
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
          value={focus}
          onChange={(event) => setFocus(event.target.value)}
          aria-label="Fokus"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      {compact ? null : (
        <label className="block text-sm">
          Catatan
          <textarea
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>
      )}
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <Button type="submit">{session ? "Simpan sesi" : "Log Session"}</Button>
    </form>
  );
}
