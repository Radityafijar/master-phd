"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SectionMap = Record<string, string>;

function sectionFields(type: string): Array<{ key: string; label: string }> {
  if (type === "GRE") {
    return [
      { key: "verbal", label: "Verbal (130-170)" },
      { key: "quant", label: "Quant (130-170)" },
      { key: "awa", label: "AWA (0-6)" },
    ];
  }
  if (type === "TOEFL") {
    return [
      { key: "reading", label: "Reading" },
      { key: "listening", label: "Listening" },
      { key: "speaking", label: "Speaking" },
      { key: "writing", label: "Writing" },
    ];
  }
  if (type === "IELTS") {
    return [
      { key: "listening", label: "Listening" },
      { key: "reading", label: "Reading" },
      { key: "writing", label: "Writing" },
      { key: "speaking", label: "Speaking" },
    ];
  }
  return [];
}

export function MockTestForm({
  prepModuleId,
  moduleType,
  test,
  onDone,
}: {
  prepModuleId: string;
  moduleType: string;
  test?: {
    id: string;
    takenAt: string;
    overall: number | null;
    sectionScores: Record<string, number> | null;
  };
  onDone?: () => void;
}) {
  const router = useRouter();
  const fields = sectionFields(moduleType);
  const [takenAt, setTakenAt] = useState(
    test ? test.takenAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
  );
  const [overall, setOverall] = useState(test?.overall != null ? String(test.overall) : "");
  const [sections, setSections] = useState<SectionMap>(() => {
    const initial: SectionMap = {};
    for (const field of fields) {
      initial[field.key] =
        test?.sectionScores?.[field.key] != null ? String(test.sectionScores[field.key]) : "";
    }
    return initial;
  });
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const sectionScores: Record<string, number> = {};
    for (const field of fields) {
      if (sections[field.key]) {
        sectionScores[field.key] = Number(sections[field.key]);
      }
    }
    const payload = {
      prepModuleId,
      testType: moduleType,
      takenAt,
      overall: overall === "" ? null : Number(overall),
      sectionScores: Object.keys(sectionScores).length ? sectionScores : null,
    };
    const response = await fetch(
      test ? `/api/internal/mock-tests/${test.id}` : "/api/internal/mock-tests",
      {
        method: test ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(test ? { takenAt, overall: payload.overall, sectionScores: payload.sectionScores } : payload),
      },
    );
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Gagal menyimpan tryout");
      return;
    }
    onDone?.();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" data-testid="mock-test-form">
      <label className="block text-sm">
        Tanggal
        <Input
          className="mt-1"
          type="date"
          value={takenAt}
          onChange={(event) => setTakenAt(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm">
        Overall {moduleType === "GRE" ? "(opsional)" : ""}
        <Input
          className="mt-1"
          type="number"
          step="0.5"
          value={overall}
          onChange={(event) => setOverall(event.target.value)}
        />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="block text-sm">
            {field.label}
            <Input
              className="mt-1"
              type="number"
              step="0.5"
              value={sections[field.key] ?? ""}
              onChange={(event) =>
                setSections((current) => ({ ...current, [field.key]: event.target.value }))
              }
            />
          </label>
        ))}
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <Button type="submit">{test ? "Simpan skor" : "Catat tryout"}</Button>
    </form>
  );
}
