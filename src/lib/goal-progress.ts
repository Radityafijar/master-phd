export const GOAL_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

export const MILESTONE_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
] as const;

export type GoalStatus = (typeof GOAL_STATUSES)[number];
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];

export type GoalProgress = {
  completed: number;
  total: number;
  percent: number;
  label: string;
};

export function isMilestoneCompleted(status: string): boolean {
  return status === "COMPLETED" || status === "done" || status === "Selesai";
}

export function goalProgress(
  milestones: Array<{ status: string }>,
): GoalProgress {
  const total = milestones.length;
  const completed = milestones.filter((item) => isMilestoneCompleted(item.status)).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return {
    completed,
    total,
    percent,
    label: `${completed}/${total} milestones (${percent}%)`,
  };
}

export function withGoalProgress<T extends { milestones: Array<{ status: string }> }>(
  goal: T,
): T & { progress: GoalProgress } {
  return { ...goal, progress: goalProgress(goal.milestones) };
}
