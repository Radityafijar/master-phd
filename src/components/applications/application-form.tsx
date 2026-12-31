"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type ProgramOption = {
  id: string;
  name: string;
  universityName: string;
  targetIntake: string | null;
};

export function ApplicationForm({
  programs,
  defaultProgramId,
}: {
  programs: ProgramOption[];
  defaultProgramId?: string;
}) {
  const router = useRouter();
  const [programId, setProgramId] = useState(defaultProgramId ?? programs[0]?.id ?? "");
  const selected = programs.find((item) => item.id === programId);
  const [intake, setIntake] = useState(selected?.targetIntake ?? "");
  const [fundingPlan, setFundingPlan] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/internal/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        programId,
        intake: intake || null,
        fundingPlan: fundingPlan || null,
      }),
    });
    const payload = (await response.json().catch(() => null)) as
      | { application?: { id: string }; error?: string }
      | null;
    if (!response.ok || !payload?.application) {
      setError(payload?.error ?? "Gagal membuat aplikasi");
      return;
    }
    router.push(`/applications/${payload.application.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">Buat aplikasi</h2>
      <label className="block text-sm">
        Program
        <select
          className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
          value={programId}
          onChange={(event) => {
            const nextId = event.target.value;
            setProgramId(nextId);
            const next = programs.find((item) => item.id === nextId);
            setIntake(next?.targetIntake ?? "");
          }}
          required
        >
          {programs.map((program) => (
            <option key={program.id} value={program.id}>
              {program.name} · {program.universityName}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Intake
        <Input
          className="mt-1"
          value={intake}
          onChange={(event) => setIntake(event.target.value)}
        />
      </label>
      <label className="block text-sm">
        Rencana pendanaan
        <Input
          className="mt-1"
          value={fundingPlan}
          onChange={(event) => setFundingPlan(event.target.value)}
          placeholder="Fellowship"
        />
      </label>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <Button type="submit">Simpan aplikasi</Button>
    </form>
  );
}
