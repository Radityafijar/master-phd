import { listGoals } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { formatDateWib } from "@/lib/dates";

export default async function GoalsPage() {
  const goals = await listGoals();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Goals & Milestone"
        description="Tujuan studi dan milestone terkait. CRUD lengkap menyusul pada issue #23."
      />
      {goals.length === 0 ? (
        <EmptyState
          title="Belum ada goal"
          description="Model Goal dan Milestone sudah tersedia. Data akan muncul setelah diisi pada MVP 2."
        />
      ) : (
        <div className="space-y-3">
          {goals.map((goal) => (
            <Card key={goal.id}>
              <h2 className="font-semibold text-slate-900">{goal.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{goal.description ?? "—"}</p>
              <p className="mt-2 text-xs text-slate-500">
                Target: {formatDateWib(goal.targetDate)} · {goal.status}
              </p>
              <ul className="mt-3 space-y-1 text-sm">
                {goal.milestones.map((milestone) => (
                  <li key={milestone.id}>
                    {milestone.title} · {formatDateWib(milestone.dueDate)} · {milestone.status}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
