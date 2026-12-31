import Link from "next/link";
import { Card } from "@/components/ui/card";
import { FundingPriorityBadge } from "@/components/programs/funding-priority-badge";

type ScholarshipCardProps = {
  scholarship: {
    id: string;
    name: string;
    fundingPriority: number | null;
    tuitionCoverage: string | null;
    livingStipend: string | null;
    programs: unknown[];
  };
};

export function ScholarshipCard({ scholarship }: ScholarshipCardProps) {
  return (
    <Card data-testid="scholarship-card" data-priority={scholarship.fundingPriority ?? ""}>
      <Link
        href={`/scholarships/${scholarship.id}`}
        className="text-base font-semibold text-slate-900 hover:underline"
      >
        {scholarship.name}
      </Link>
      <div className="mt-2">
        <FundingPriorityBadge priority={scholarship.fundingPriority} />
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Cakupan: {scholarship.tuitionCoverage ?? "—"}
      </p>
      <p className="text-sm text-slate-600">
        Stipend: {scholarship.livingStipend ?? "—"}
      </p>
      <p className="mt-2 text-sm text-slate-700">
        {scholarship.programs.length} programs terhubung
      </p>
    </Card>
  );
}
