import Link from "next/link";
import type { Confidence } from "@prisma/client";
import { FundingPriorityBadge } from "@/components/programs/funding-priority-badge";
import { RequirementsList } from "@/components/programs/requirements-list";
import { ScholarshipCard } from "@/components/programs/scholarship-card";
import { ConfidenceBadge } from "@/components/deadlines/confidence-badge";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { formatDateWib } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import {
  detectGreStatus,
  extractGreMinimumScore,
  greBadgeLabel,
} from "@/lib/gre-detection";

type ProgramDetailData = {
  id: string;
  name: string;
  level: string;
  field: string;
  targetIntake: string | null;
  durationMonths: number | null;
  fitScore: number | null;
  fundingPriority: number | null;
  familySupport: string | null;
  remoteWorkRule: string | null;
  stipend: string | null;
  greReq?: string | null;
  sourceUrl: string | null;
  verifiedAt: Date | null;
  confidence: Confidence;
  university: { name: string; country: string };
  requirements: Array<{
    id: string;
    requirement: string;
    mandatory: boolean;
    status: string;
  }>;
  scholarships: Array<{
    scholarship: {
      id: string;
      name: string;
      tuitionCoverage: string | null;
      livingStipend: string | null;
      otherBenefits: string | null;
    };
  }>;
};

export function ProgramDetail({
  program,
  canCreateApplication,
}: {
  program: ProgramDetailData;
  canCreateApplication: boolean;
}) {
  const greStatus = detectGreStatus(program.requirements, program.greReq);
  const greMinimum = extractGreMinimumScore([
    program.greReq,
    ...program.requirements.map((item) => item.requirement),
  ]);

  return (
    <article className="space-y-6">
      <PageHeader
        title={program.name}
        description={`${program.university.name} · ${program.university.country} · ${program.level} · ${program.field}`}
        actions={
          canCreateApplication ? (
            <Link
              href={`/applications?programId=${program.id}`}
              className="inline-flex rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Buat Aplikasi
            </Link>
          ) : null
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <FundingPriorityBadge priority={program.fundingPriority} />
        {greBadgeLabel(greStatus) ? (
          <Badge tone={greStatus === "required" ? "red" : "yellow"}>
            {greBadgeLabel(greStatus)}
          </Badge>
        ) : null}
        <span className="text-sm text-slate-600">
          Intake: {program.targetIntake ?? "—"}
          {program.durationMonths ? ` · ${program.durationMonths} bulan` : ""}
        </span>
        <span className="text-sm text-slate-600">Fit score: {program.fitScore ?? "—"}</span>
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Persyaratan</h2>
        <RequirementsList
          items={program.requirements}
          highlightGre={greStatus === "required"}
          greMinimumScore={greMinimum}
        />
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Beasiswa</h2>
        {program.scholarships.length === 0 ? (
          <p className="text-sm text-slate-600">Belum ada beasiswa terhubung.</p>
        ) : (
          program.scholarships.map((link) => (
            <ScholarshipCard key={link.scholarship.id} scholarship={link.scholarship} />
          ))
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="text-sm font-semibold">Dukungan keluarga</h2>
          <p className="mt-2 text-sm text-slate-600">{program.familySupport ?? "—"}</p>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold">Aturan kerja remote</h2>
          <p className="mt-2 text-sm text-slate-600">{program.remoteWorkRule ?? "—"}</p>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold">Stipend</h2>
          <p className="mt-2 text-sm text-slate-600">{program.stipend ?? "—"}</p>
        </Card>
      </div>

      <Card className="space-y-2">
        <h2 className="text-lg font-semibold">Sumber dan verifikasi</h2>
        {program.sourceUrl ? (
          <a
            href={program.sourceUrl}
            className="text-sm text-indigo-700 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            {program.sourceUrl}
          </a>
        ) : (
          <p className="text-sm text-slate-600">Sumber belum tercatat.</p>
        )}
        <p className="text-sm text-slate-600">
          Diverifikasi: {formatDateWib(program.verifiedAt)}
        </p>
        <ConfidenceBadge confidence={program.confidence} />
      </Card>
    </article>
  );
}
