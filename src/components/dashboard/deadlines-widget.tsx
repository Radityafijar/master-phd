import Link from "next/link";
import { Card } from "@/components/ui/card";
import { daysUntil, formatDateWib } from "@/lib/dates";

type DeadlineItem = {
  id: string;
  date: Date;
  title: string;
  program: { name: string } | null;
  scholarship: { name: string } | null;
};

export function DeadlinesWidget({ deadlines }: { deadlines: DeadlineItem[] }) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900">Deadline Mendatang</h2>
      {deadlines.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">
          Belum ada deadline.{" "}
          <Link href="/deadlines" className="text-indigo-700">
            Lihat deadline
          </Link>
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {deadlines.map((deadline) => {
            const soon = daysUntil(deadline.date) <= 7;
            return (
              <li
                key={deadline.id}
                className={
                  soon
                    ? "rounded-lg bg-rose-50 p-2 text-rose-800"
                    : "rounded-lg bg-slate-50 p-2"
                }
              >
                <p className="text-sm font-medium">{deadline.title}</p>
                <p className="font-mono text-xs tabular-nums">
                  {formatDateWib(deadline.date)} ·{" "}
                  {deadline.program?.name ?? deadline.scholarship?.name ?? "—"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
