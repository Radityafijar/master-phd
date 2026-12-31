import Link from "next/link";
import type { Confidence } from "@prisma/client";
import { FundingPriorityBadge } from "@/components/programs/funding-priority-badge";
import { RequirementsList } from "@/components/programs/requirements-list";
import { ScholarshipCard } from "@/components/programs/scholarship-card";
import { ConfidenceBadge } from "@/components/deadlines/confidence-badge";
import { formatDateWib } from "@/lib/dates";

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
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-900">{program.name}</h1>
        <p className="text-sm text-slate-600">
          {program.university.name} · {program.university.country} · {program.level} ·{" "}
          {program.field}
        </p>
        <p className="text-sm text-slate-600">
          Intake: {program.targetIntake ?? "—"}
          {program.durationMonths ? ` · ${program.durationMonths} bulan` : ""}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <FundingPriorityBadge priority={program.fundingPriority} />
          <span className="text-sm">Fit score: {program.fitScore ?? "—"}</span>
        </div>
        {canCreateApplication ? (
          <Link
            href={`/applications?programId=${program.id}`}
            className="inline-flex rounded-md bg-indigo-600 px-3 py-2 text-sm text-white"
          >
            Buat Aplikasi
          </Link>
        ) : null}
      </header>

      <section>
        <h2 className="mb-2 text-lg font-medium">Persyaratan</h2>
        <RequirementsList items={program.requirements} />
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-medium">Beasiswa</h2>
        {program.scholarships.length === 0 ? (
          <p className="text-sm text-slate-600">Belum ada beasiswa terhubung.</p>
        ) : (
          program.scholarships.map((link) => (
            <ScholarshipCard key={link.scholarship.id} scholarship={link.scholarship} />
          ))
        )}
      </section>

      <section>
        <h2 className="text-lg font-medium">Dukungan keluarga</h2>
        <p className="text-sm text-slate-600">{program.familySupport ?? "—"}</p>
      </section>

      <section>
        <h2 className="text-lg font-medium">Aturan kerja remote</h2>
        <p className="text-sm text-slate-600">{program.remoteWorkRule ?? "—"}</p>
      </section>

      <section>
        <h2 className="text-lg font-medium">Stipend</h2>
        <p className="text-sm text-slate-600">{program.stipend ?? "—"}</p>
      </section>

      <section className="space-y-1">
        <h2 className="text-lg font-medium">Sumber dan verifikasi</h2>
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
      </section>
    </article>
  );
}
