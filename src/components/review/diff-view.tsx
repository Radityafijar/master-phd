import { computeDiff } from "@/lib/diff";

export function DiffView({
  current,
  proposed,
}: {
  current: Record<string, unknown> | null;
  proposed: Record<string, unknown>;
}) {
  const rows = computeDiff(current, proposed);
  if (!current) {
    return (
      <div>
        <p className="mb-2 text-xs font-semibold text-indigo-700">New record</p>
        <pre className="overflow-x-auto rounded-lg bg-slate-50 p-3 text-xs">
          {JSON.stringify(proposed, null, 2)}
        </pre>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-xs">
        <thead>
          <tr className="text-left text-slate-500">
            <th className="p-2">Field</th>
            <th className="p-2">Current</th>
            <th className="p-2">Proposed</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.field} className={row.changed ? "bg-amber-50" : ""}>
              <td className="p-2 font-medium">{row.field}</td>
              <td className="p-2">{JSON.stringify(row.current)}</td>
              <td className="p-2">{JSON.stringify(row.proposed)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
