"use client";

import { useMemo, useState } from "react";
import { PrepModuleCard, type PrepModuleCardData } from "@/components/prep/prep-module-card";
import { QuickLogModal } from "@/components/prep/quick-log-modal";
import { WeeklyHours } from "@/components/prep/weekly-hours";
import type { WeeklyHoursSummary } from "@/lib/queries/weekly-hours";
import { EmptyState } from "@/components/ui/empty-state";

export function PrepOverview({
  modules,
  weekly,
}: {
  modules: PrepModuleCardData[];
  weekly: WeeklyHoursSummary;
}) {
  const [quickLogId, setQuickLogId] = useState<string | null>(null);
  const hoursById = useMemo(
    () => new Map(weekly.modules.map((item) => [item.id, item.hoursLabel])),
    [weekly.modules],
  );
  const selected = modules.find((item) => item.id === quickLogId);

  return (
    <div className="space-y-6">
      <WeeklyHours summary={weekly} />
      {modules.length === 0 ? (
        <EmptyState
          title="Belum ada modul persiapan"
          description="Buat modul IELTS, GRE, SOP, atau persiapan lain untuk mulai mencatat progres."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {modules.map((prepModule) => (
            <PrepModuleCard
              key={prepModule.id}
              module={{
                ...prepModule,
                weeklyHoursLabel: hoursById.get(prepModule.id) ?? "0h this week",
              }}
              onQuickLog={setQuickLogId}
            />
          ))}
        </div>
      )}
      {selected ? (
        <QuickLogModal
          moduleId={selected.id}
          moduleTitle={selected.title}
          moduleType={selected.type}
          onClose={() => setQuickLogId(null)}
        />
      ) : null}
    </div>
  );
}
