import { getCurrentUser } from "@/lib/auth";
import { listGoals } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { GoalCard } from "@/components/goals/goal-card";
import { GoalForm } from "@/components/goals/goal-form";
import { ViewerReadOnlyNotice } from "@/components/ui/viewer-notice";

export default async function GoalsPage() {
  const [user, goals] = await Promise.all([getCurrentUser(), listGoals()]);
  const canMutate = user?.role === "OWNER";

  return (
    <section className="space-y-6">
      <PageHeader
        title="Goals & Milestone"
        description="Tujuan studi dan milestone terkait, lengkap dengan progres penyelesaian."
      />
      {user?.role === "VIEWER" ? <ViewerReadOnlyNotice pageName="Goals & Milestone" /> : null}
      {canMutate ? <GoalForm /> : null}
      {goals.length === 0 ? (
        <EmptyState
          title="Belum ada goal"
          description="Buat goal pertama untuk mulai memantau milestone studi."
        />
      ) : (
        <div className="space-y-3">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              canMutate={canMutate}
              goal={{
                id: goal.id,
                title: goal.title,
                description: goal.description,
                targetDate: goal.targetDate,
                status: goal.status,
                progress: goal.progress,
                milestones: goal.milestones.map((milestone) => ({
                  id: milestone.id,
                  title: milestone.title,
                  dueDate: milestone.dueDate,
                  status: milestone.status,
                })),
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
