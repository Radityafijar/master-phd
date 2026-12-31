"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { WeeklyHistory } from "@/components/prep/weekly-history";
import type { WeeklyHoursSummary } from "@/lib/queries/weekly-hours";

export function WeeklyHours({ summary }: { summary: WeeklyHoursSummary }) {
  const [open, setOpen] = useState(false);

  return (
    <section className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-white p-5" data-testid="this-week-card">
        <p className="text-xs font-medium text-slate-500">This Week</p>
        <p className="mt-1 font-mono text-2xl font-bold text-slate-900">{summary.thisWeekLabel}</p>
        {summary.empty ? (
          <p className="mt-1 text-sm text-slate-500">Start a study session!</p>
        ) : null}
        <Button className="mt-3" variant="secondary" onClick={() => setOpen((value) => !value)}>
          Weekly History
        </Button>
      </div>
      {open ? <WeeklyHistory summary={summary} /> : null}
    </section>
  );
}
