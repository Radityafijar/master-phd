import { notFound } from "next/navigation";
import { requireOwnerPage } from "@/lib/owner-page";
import { getPrepModuleDetailed } from "@/lib/queries/prep";
import { PageHeader } from "@/components/ui/page-header";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { ChecklistSection } from "@/components/prep/checklist-section";
import { LogSessionPanel } from "@/components/prep/log-session-panel";
import { SessionHistory } from "@/components/prep/session-history";
import { MockTestForm } from "@/components/prep/mock-test-form";
import { MockTestHistory } from "@/components/prep/mock-test-history";
import { ScoreTrendChart } from "@/components/prep/score-trend-chart";
import { toChartData } from "@/lib/chart-data";
import { parseTargetScore } from "@/lib/score-validation";
import { PrepModuleEditor } from "@/components/prep/prep-module-editor";

export default async function PrepModuleDetailPage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  await requireOwnerPage();
  const { moduleId } = await params;
  const prepModule = await getPrepModuleDetailed(moduleId);
  if (!prepModule) {
    notFound();
  }

  const sectionScores = (value: unknown): Record<string, number> | null => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const result: Record<string, number> = {};
    for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
      if (typeof raw === "number") result[key] = raw;
    }
    return result;
  };

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={prepModule.title} />
      <PageHeader
        title={prepModule.title}
        description={`${prepModule.type} · ${prepModule.status} · target ${prepModule.targetScore ?? "—"}`}
      />
      <PrepModuleEditor
        module={{
          id: prepModule.id,
          title: prepModule.title,
          targetScore: prepModule.targetScore,
          targetDate: prepModule.targetDate,
          status: prepModule.status,
        }}
      />
      <ChecklistSection items={prepModule.checklist} progress={prepModule.checklistProgress} />
      <div className="grid gap-4 lg:grid-cols-2">
        <LogSessionPanel prepModuleId={prepModule.id} moduleType={prepModule.type} />
        <section className="rounded-xl border border-slate-200 bg-white p-5" id="mock-test">
          <h2 className="mb-3 font-semibold">Catat tryout</h2>
          <MockTestForm prepModuleId={prepModule.id} moduleType={prepModule.type} />
        </section>
      </div>
      <SessionHistory
        prepModuleId={prepModule.id}
        moduleType={prepModule.type}
        sessions={prepModule.sessions.map((session) => ({
          id: session.id,
          startedAt: session.startedAt.toISOString(),
          durationMin: session.durationMin,
          focus: session.focus,
          notes: session.notes,
        }))}
      />
      <MockTestHistory
        prepModuleId={prepModule.id}
        moduleType={prepModule.type}
        tests={prepModule.mockTests.map((test) => ({
          id: test.id,
          takenAt: test.takenAt.toISOString(),
          overall: test.overall,
          sectionScores: sectionScores(test.sectionScores),
        }))}
      />
      <ScoreTrendChart
        type={prepModule.type}
        targetScore={parseTargetScore(prepModule.targetScore)}
        targetLabel={prepModule.targetScore}
        points={toChartData(prepModule.mockTests)}
        addHref="#mock-test"
      />
    </section>
  );
}
