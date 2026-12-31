import Link from "next/link";
import { Card } from "@/components/ui/card";
import { ConfidenceBadge } from "@/components/deadlines/confidence-badge";
import { formatDateWib } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Confidence } from "@prisma/client";

type DeadlineCardProps = {
  deadline: {
    id: string;
    date: Date;
    title: string;
    confidence: Confidence;
    program: { id: string; name: string } | null;
    scholarship: { id: string; name: string } | null;
  };
  past?: boolean;
};

export function DeadlineCard({ deadline, past = false }: DeadlineCardProps) {
  return (
    <Card className={cn(past && "opacity-60")} data-testid="deadline-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm text-slate-500">{formatDateWib(deadline.date)}</p>
          <Link
            href={`/deadlines/${deadline.id}`}
            className="font-medium text-slate-900 hover:text-indigo-700 hover:underline"
          >
            {deadline.title}
          </Link>
          {deadline.program ? (
            <Link
              href={`/programs/${deadline.program.id}`}
              className="text-sm text-indigo-700 hover:underline"
            >
              {deadline.program.name}
            </Link>
          ) : deadline.scholarship ? (
            <Link
              href={`/scholarships/${deadline.scholarship.id}`}
              className="text-sm text-indigo-700 hover:underline"
            >
              {deadline.scholarship.name}
            </Link>
          ) : (
            <p className="text-sm text-slate-500">Tidak terikat program</p>
          )}
        </div>
        <ConfidenceBadge confidence={deadline.confidence} />
      </div>
    </Card>
  );
}
