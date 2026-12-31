import { Suspense } from "react";
import { listDeadlines, parseDeadlineFilters } from "@/lib/queries/deadlines";
import { DeadlineCard } from "@/components/deadlines/deadline-card";
import { DeadlineFilters } from "@/components/deadlines/deadline-filters";
import { startOfTodayUtc } from "@/lib/dates";

export default async function DeadlinesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const deadlines = await listDeadlines(parseDeadlineFilters(await searchParams));
  const today = startOfTodayUtc();
  const upcoming = deadlines.filter((item) => item.date >= today);
  const past = deadlines.filter((item) => item.date < today);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Deadline</h1>
      <Suspense>
        <DeadlineFilters />
      </Suspense>
      <div className="space-y-3">
        {upcoming.map((deadline) => (
          <DeadlineCard key={deadline.id} deadline={deadline} />
        ))}
      </div>
      {past.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-lg font-medium text-slate-700">Sudah lewat</h2>
          {past.map((deadline) => (
            <DeadlineCard key={deadline.id} deadline={deadline} past />
          ))}
        </div>
      ) : null}
    </section>
  );
}
