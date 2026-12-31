import { Card } from "@/components/ui/card";
import { MiniScoreChart } from "@/components/prep/mini-score-chart";
import { formatHours } from "@/lib/weekly-hours";

type PrepModuleItem = {
  id: string;
  type: string;
  title: string;
  targetScore: string | null;
  mockTests: Array<{ overall: number | null }>;
  checklistProgress?: { done: number; total: number; percent: number; label: string };
};

export function PrepProgressWidget({
  modules,
  weeklyHours,
  lastFourWeeks,
  recentScores,
  scoreComparison,
  preparingGre,
  greRequiredCount,
}: {
  modules: PrepModuleItem[];
  weeklyHours?: number;
  lastFourWeeks?: Array<{ week: string; total: number }>;
  recentScores?: number[];
  scoreComparison?: { current: number | null; target: number | null };
  preparingGre?: boolean;
  greRequiredCount?: number;
}) {
  const ielts = modules.find((item) => item.type === "IELTS");
  const gre = modules.find((item) => item.type === "GRE");
  const scored = modules.filter((item) => item.mockTests[0]?.overall != null).length;
  const percent = modules.length === 0 ? 0 : Math.round((scored / modules.length) * 100);
  const maxWeek = Math.max(...(lastFourWeeks ?? []).map((item) => item.total), 1);

  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900">Progres Persiapan</h2>
      {modules.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">Belum ada modul persiapan.</p>
      ) : (
        <div className="mt-3 space-y-3 text-sm">
          <p>
            IELTS: {ielts?.mockTests[0]?.overall ?? "—"} / {ielts?.targetScore ?? "—"}
          </p>
          <p>
            GRE: {gre?.mockTests[0]?.overall ?? "—"} / {gre?.targetScore ?? "—"}
          </p>
          <p>Progres keseluruhan: {percent}%</p>
          <p data-testid="study-this-week">
            Study this week: {formatHours(weeklyHours ?? 0)}h
          </p>
          {lastFourWeeks && lastFourWeeks.length > 0 ? (
            <div className="flex h-12 items-end gap-1" data-testid="weekly-mini-chart">
              {[...lastFourWeeks].reverse().map((week) => (
                <div
                  key={week.week}
                  className="flex-1 rounded-t bg-indigo-500"
                  style={{ height: `${Math.max(8, (week.total / maxWeek) * 100)}%` }}
                  title={`${week.week}: ${formatHours(week.total)}h`}
                />
              ))}
            </div>
          ) : null}
          <MiniScoreChart
            scores={recentScores ?? []}
            current={scoreComparison?.current ?? null}
            target={scoreComparison?.target ?? null}
          />
          {preparingGre ? (
            <p data-testid="gre-dashboard-note">
              {greRequiredCount ?? 0} of your shortlisted programs require GRE
            </p>
          ) : null}
          <div className="space-y-2">
            {modules.map((prepModule) => (
              <div key={prepModule.id}>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>{prepModule.title}</span>
                  <span>{prepModule.checklistProgress?.label ?? "0/0 (0%)"}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${prepModule.checklistProgress?.percent ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
