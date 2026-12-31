"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { StudySessionForm } from "@/components/prep/study-session-form";
import { formatDateTimeWib } from "@/lib/dates";

export function SessionHistory({
  moduleType,
  prepModuleId,
  sessions,
}: {
  moduleType: string;
  prepModuleId: string;
  sessions: Array<{
    id: string;
    startedAt: string;
    durationMin: number;
    focus: string | null;
    notes: string | null;
  }>;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);

  async function remove(id: string) {
    await fetch(`/api/internal/study-sessions/${id}`, { method: "DELETE" });
    router.refresh();
  }

  const totalMin = sessions.reduce((sum, session) => sum + session.durationMin, 0);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5" data-testid="session-history">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Riwayat sesi</h2>
        <span className="text-sm text-slate-600">{(totalMin / 60).toFixed(1)} jam total</span>
      </div>
      {sessions.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">Belum ada sesi belajar.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {sessions.map((session) => (
            <li key={session.id} className="rounded-lg border border-slate-200 p-3 text-sm">
              {editingId === session.id ? (
                <StudySessionForm
                  prepModuleId={prepModuleId}
                  moduleType={moduleType}
                  session={session}
                  onDone={() => setEditingId(null)}
                />
              ) : (
                <>
                  <p className="font-medium">
                    {formatDateTimeWib(session.startedAt)} · {session.durationMin} menit ·{" "}
                    {session.focus ?? "General"}
                  </p>
                  {session.notes ? (
                    <p className="mt-1 text-slate-600">
                      {session.notes.length > 80 ? `${session.notes.slice(0, 80)}…` : session.notes}
                    </p>
                  ) : null}
                  <div className="mt-2 flex gap-2">
                    <Button variant="secondary" onClick={() => setEditingId(session.id)}>
                      Ubah
                    </Button>
                    <Button variant="danger" onClick={() => remove(session.id)}>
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
