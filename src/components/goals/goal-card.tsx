"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MilestoneList, type MilestoneItem } from "@/components/goals/milestone-list";
import { formatDateWib } from "@/lib/dates";
import type { GoalProgress } from "@/lib/goal-progress";

export type GoalCardData = {
  id: string;
  title: string;
  description: string | null;
  targetDate: string | Date | null;
  status: string;
  milestones: MilestoneItem[];
  progress: GoalProgress;
};

const STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "Belum mulai",
  IN_PROGRESS: "Berjalan",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
  active: "Aktif",
};

export function GoalCard({
  goal,
  canMutate,
}: {
  goal: GoalCardData;
  canMutate: boolean;
}) {
  const router = useRouter();

  async function updateStatus(status: string) {
    await fetch(`/api/internal/goals/${goal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Hapus goal ini beserta milestone-nya?")) return;
    await fetch(`/api/internal/goals/${goal.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card data-testid="goal-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">{goal.title}</h2>
          <p className="mt-1 text-sm text-slate-600">{goal.description ?? "—"}</p>
          <p className="mt-2 text-xs text-slate-500">
            Target: {formatDateWib(goal.targetDate)}
          </p>
        </div>
        <Badge tone={goal.status === "COMPLETED" ? "green" : "indigo"}>
          {STATUS_LABELS[goal.status] ?? goal.status}
        </Badge>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>{goal.progress.label}</span>
          <span>{goal.progress.percent}%</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-indigo-600"
            style={{ width: `${goal.progress.percent}%` }}
          />
        </div>
      </div>

      <div className="mt-4">
        <MilestoneList
          goalId={goal.id}
          milestones={goal.milestones}
          canMutate={canMutate}
        />
      </div>

      {canMutate ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {goal.status !== "IN_PROGRESS" ? (
            <Button variant="secondary" onClick={() => updateStatus("IN_PROGRESS")}>
              Tandai berjalan
            </Button>
          ) : null}
          {goal.status !== "COMPLETED" ? (
            <Button variant="secondary" onClick={() => updateStatus("COMPLETED")}>
              Tandai selesai
            </Button>
          ) : null}
          <Button variant="danger" onClick={remove}>
            Hapus goal
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
