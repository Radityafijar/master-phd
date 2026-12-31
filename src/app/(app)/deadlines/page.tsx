import { Suspense } from "react";
import Link from "next/link";
import { listDeadlines, parseDeadlineFilters } from "@/lib/queries/deadlines";
import { DeadlineCard } from "@/components/deadlines/deadline-card";
import { DeadlineFilters } from "@/components/deadlines/deadline-filters";
import { PageHeader } from "@/components/ui/page-header";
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
    <section className="space-y-6">
      <PageHeader
        title="Deadline"
        description="Setiap tanggal menampilkan tingkat keyakinan, sumber, dan tautan program atau beasiswa."
        actions={
          <Link
            href="/calendar"
            className="inline-flex rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Buka Kalender
          </Link>
        }
      />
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
