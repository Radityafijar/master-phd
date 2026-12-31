"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MockTestForm } from "@/components/prep/mock-test-form";
import { formatDateWib } from "@/lib/dates";

export function MockTestHistory({
  prepModuleId,
  moduleType,
  tests,
}: {
  prepModuleId: string;
  moduleType: string;
  tests: Array<{
    id: string;
    takenAt: string;
    overall: number | null;
    sectionScores: Record<string, number> | null;
  }>;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);

  async function remove(id: string) {
    await fetch(`/api/internal/mock-tests/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5" data-testid="mock-test-history">
      <h2 className="font-semibold">Riwayat tryout</h2>
      {tests.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">Belum ada skor tryout.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {tests.map((test) => (
            <li key={test.id} className="rounded-lg border border-slate-200 p-3 text-sm">
              {editingId === test.id ? (
                <MockTestForm
                  prepModuleId={prepModuleId}
                  moduleType={moduleType}
                  test={test}
                  onDone={() => setEditingId(null)}
                />
              ) : (
                <>
                  <p className="font-medium">
                    {formatDateWib(test.takenAt)} · Overall {test.overall ?? "—"}
                  </p>
                  {test.sectionScores ? (
                    <p className="mt-1 text-slate-600">
                      {Object.entries(test.sectionScores)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(" · ")}
                    </p>
                  ) : null}
                  <div className="mt-2 flex gap-2">
                    <Button variant="secondary" onClick={() => setEditingId(test.id)}>
                      Ubah
                    </Button>
                    <Button variant="danger" onClick={() => remove(test.id)}>
                      Hapus
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
