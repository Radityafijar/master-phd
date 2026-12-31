import type { ApplicationStage } from "@prisma/client";
import { STAGE_LABELS } from "@/lib/application-stages";
import { stageTone } from "@/lib/pipeline";
import { formatDateTimeWib } from "@/lib/dates";
import { cn } from "@/lib/utils";

const DOT: Record<string, string> = {
  green: "bg-emerald-500",
  red: "bg-rose-500",
  yellow: "bg-amber-400",
  gray: "bg-slate-400",
  indigo: "bg-indigo-500",
};

export function StageHistory({
  events,
  currentStage,
}: {
  events: Array<{
    id: string;
    fromStage: ApplicationStage | null;
    toStage: ApplicationStage;
    note: string | null;
    changedAt: Date;
  }>;
  currentStage: ApplicationStage;
}) {
  const ordered = [...events].sort(
    (a, b) => b.changedAt.getTime() - a.changedAt.getTime(),
  );

  return (
    <ol className="relative mt-3 space-y-4 border-l-2 border-indigo-200 pl-5" data-testid="stage-history">
      {ordered.map((event) => {
        const current = event.toStage === currentStage;
        return (
          <li key={event.id} className="relative text-sm" data-current={current ? "true" : "false"}>
            <span
              className={cn(
                "absolute -left-[27px] top-1 h-3 w-3 rounded-full",
                DOT[stageTone(event.toStage)],
                current && "ring-2 ring-indigo-400 ring-offset-2",
              )}
            />
            <p className={cn("font-medium text-slate-900", current && "text-indigo-800")}>
              {event.fromStage ? STAGE_LABELS[event.fromStage] : "Awal"} →{" "}
              {STAGE_LABELS[event.toStage]}
              {current ? " · tahap saat ini" : ""}
            </p>
            <p className="text-xs text-slate-500">{formatDateTimeWib(event.changedAt)}</p>
            {event.note ? <p className="mt-1 text-slate-600">{event.note}</p> : null}
          </li>
        );
      })}
    </ol>
  );
}
