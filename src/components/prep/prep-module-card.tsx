"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export type PrepModuleCardData = {
  id: string;
  type: string;
  title: string;
  targetScore: string | null;
  targetDate: string | Date | null;
  status: string;
  checklistProgress: string;
  checklistPercent: number;
  latestScoreLabel: string | null;
  weeklyHoursLabel?: string;
};

export function PrepModuleCard({
  module,
  onQuickLog,
}: {
  module: PrepModuleCardData;
  onQuickLog?: (moduleId: string) => void;
}) {
  return (
    <Card data-testid="prep-module-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/prep/${module.id}`}
            className="font-semibold text-slate-900 hover:text-indigo-700"
          >
            {module.title}
          </Link>
          <p className="mt-1 text-sm text-slate-600">
            {module.type} · {module.status} · target {module.targetScore ?? "—"}
          </p>
        </div>
        {onQuickLog ? (
          <Button variant="secondary" onClick={() => onQuickLog(module.id)}>
            Quick Log
          </Button>
        ) : null}
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>{module.checklistProgress}</span>
          <span>{module.weeklyHoursLabel ?? "0h this week"}</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600"
            style={{ width: `${module.checklistPercent}%` }}
            data-testid="prep-progress-bar"
          />
        </div>
      </div>
      {module.latestScoreLabel ? (
        <p className="mt-2 text-sm text-slate-700">{module.latestScoreLabel}</p>
      ) : null}
    </Card>
  );
}
