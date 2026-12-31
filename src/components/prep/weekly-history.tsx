import type { WeeklyHoursSummary } from "@/lib/queries/weekly-hours";
import { formatHours } from "@/lib/weekly-hours";

export function WeeklyHistory({ summary }: { summary: WeeklyHoursSummary }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-4" data-testid="weekly-history">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="text-slate-500">
            <th className="py-2 pr-3">Week</th>
            {summary.modules.map((prepModule) => (
              <th key={prepModule.id} className="py-2 pr-3">
                {prepModule.title}
              </th>
            ))}
            <th className="py-2">Total</th>
          </tr>
        </thead>
        <tbody>
          {summary.history.map((row) => (
            <tr key={row.monday} className="border-t border-slate-100">
              <td className="py-2 pr-3">{row.week}</td>
              {summary.modules.map((prepModule) => (
                <td key={prepModule.id} className="py-2 pr-3">
                  {formatHours(row.byModule[prepModule.id] ?? 0)}h
                </td>
              ))}
              <td className="py-2">{formatHours(row.total)}h</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
