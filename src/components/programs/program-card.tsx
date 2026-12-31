import Link from "next/link";
import { Card } from "@/components/ui/card";
import { FundingPriorityBadge } from "@/components/programs/funding-priority-badge";
import { ComparisonCheckbox } from "@/components/programs/comparison-checkbox";
import { Badge } from "@/components/ui/badge";
import { greBadgeLabel, type GreStatus } from "@/lib/gre-detection";
import { cn } from "@/lib/utils";

type ProgramCardProps = {
  program: {
    id: string;
    name: string;
    level: string;
    windowTag: string;
    fundingPriority: number | null;
    greStatus?: GreStatus;
    university: { name: string; country: string };
  };
};

export function ProgramCard({ program }: ProgramCardProps) {
  const deprioritized = program.windowTag === "DEPRIORITIZED_EARLY_2027";

  return (
    <Card
      className={cn(deprioritized && "opacity-60")}
      data-testid="program-card"
      data-country={program.university.country}
      data-priority={program.fundingPriority ?? ""}
      data-gre={program.greStatus ?? ""}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/programs/${program.id}`}
            className="text-base font-semibold text-slate-900 hover:text-indigo-700 hover:underline"
          >
            {program.name}
          </Link>
          <p className="mt-1 text-sm text-slate-600">
            {program.university.name} · {program.university.country} · {program.level}
          </p>
          {deprioritized ? (
            <p className="mt-1 text-xs font-medium text-slate-500">Deprioritized</p>
          ) : null}
        </div>
        <ComparisonCheckbox programId={program.id} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <FundingPriorityBadge priority={program.fundingPriority} />
        {greBadgeLabel(program.greStatus ?? null) ? (
          <Badge tone={program.greStatus === "required" ? "red" : "yellow"}>
            {greBadgeLabel(program.greStatus ?? null)}
          </Badge>
        ) : null}
      </div>
    </Card>
  );
}
