import { listTasks } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateWib } from "@/lib/dates";

export default async function TasksTimelinePage() {
  const tasks = await listTasks();
  const dated = tasks.filter((task) => task.startDate || task.dueDate);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Timeline / Gantt"
        description="Daftar tugas bertanggal dari model Task. Visual Gantt penuh menyusul pada issue #27."
      />
      {dated.length === 0 ? (
        <EmptyState
          title="Belum ada tugas bertanggal"
          description="Timeline akan terisi setelah tugas memiliki tanggal mulai atau jatuh tempo."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left">
                <th className="p-3">Tugas</th>
                <th className="p-3">Mulai</th>
                <th className="p-3">Jatuh tempo</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {dated.map((task) => (
                <tr key={task.id} className="border-b border-slate-100">
                  <td className="p-3 font-medium">{task.title}</td>
                  <td className="p-3 font-mono tabular-nums">{formatDateWib(task.startDate)}</td>
                  <td className="p-3 font-mono tabular-nums">{formatDateWib(task.dueDate)}</td>
                  <td className="p-3">{task.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
