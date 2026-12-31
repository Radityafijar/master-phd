"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StudySessionForm } from "@/components/prep/study-session-form";

export function LogSessionPanel({
  prepModuleId,
  moduleType,
}: {
  prepModuleId: string;
  moduleType: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Sesi belajar</h2>
        <Button type="button" onClick={() => setOpen(true)}>
          Log Session
        </Button>
      </div>
      {open ? (
        <div className="mt-3">
          <StudySessionForm
            prepModuleId={prepModuleId}
            moduleType={moduleType}
            onDone={() => setOpen(false)}
          />
        </div>
      ) : (
        <p className="mt-2 text-sm text-slate-600">
          Catat durasi, fokus, dan catatan sesi belajar.
        </p>
      )}
    </section>
  );
}
