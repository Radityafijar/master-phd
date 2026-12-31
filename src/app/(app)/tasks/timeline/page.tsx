import { listTasks } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { GanttChart } from "@/components/timeline/gantt-chart";
import { startOfTodayUtc, toDateInputValue } from "@/lib/dates";

export default async function TasksTimelinePage() {
  const tasks = await listTasks();
  const dated = tasks
    .filter((task) => task.startDate || task.dueDate)
    .map((task) => ({
      id: task.id,
      title: task.title,
      priority: task.priority,
      startDate: task.startDate ? toDateInputValue(task.startDate) : null,
      dueDate: task.dueDate ? toDateInputValue(task.dueDate) : null,
      dependsOnIds: task.dependsOn.map((item) => item.dependsOnId),
    }));
  const unscheduled = tasks
    .filter((task) => !task.startDate && !task.dueDate)
    .map((task) => ({ id: task.id, title: task.title }));

  return (
    <section className="space-y-6">
      <PageHeader
        title="Timeline / Gantt"
        description="Batang horizontal dari tanggal mulai sampai jatuh tempo, dengan garis dependensi."
      />
      <GanttChart
        tasks={dated}
        unscheduled={unscheduled}
        todayIso={toDateInputValue(startOfTodayUtc())}
      />
    </section>
  );
}
