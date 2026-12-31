import Link from "next/link";
import { ArrowRight, Kanban } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/queries/dashboard";
import { DeadlinesWidget } from "@/components/dashboard/deadlines-widget";
import { ApplicationSummary } from "@/components/dashboard/application-summary";
import { PrepProgressWidget } from "@/components/dashboard/prep-progress-widget";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { PageHeader } from "@/components/ui/page-header";
import { ViewerReadOnlyNotice } from "@/components/ui/viewer-notice";
import { daysUntil, formatDateWib } from "@/lib/dates";

export default async function DashboardPage() {
  const [user, data] = await Promise.all([getCurrentUser(), getDashboardData()]);
  const nearest = data.nearestDeadline;
  const daysLeft = nearest ? daysUntil(nearest.date) : null;
  const ielts = data.prepModules.find((item) => item.type === "IELTS");

  return (
    <section className="space-y-6">
      <PageHeader
        title="Ringkasan Studi S2/S3 — Raditya"
        description="Jendela target mulai studi pertengahan 2027 hingga Fall 2028 (WIB). Prioritas utama: KAUST, Timur Tengah, Australia, dan Eropa."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/programs"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Jelajahi Program
            </Link>
            {user?.role === "OWNER" ? (
              <Link
                href="/tasks/board"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                <Kanban className="h-3.5 w-3.5" />
                Buka Kanban
              </Link>
            ) : null}
          </div>
        }
      />

      {user?.role === "VIEWER" ? <ViewerReadOnlyNotice pageName="Ringkasan" /> : null}

      {nearest ? (
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-indigo-200/80 bg-white p-5 sm:p-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-indigo-700">
              Deadline Terdekat (Jendela Aktif)
            </div>
            <h2 className="text-xl font-bold text-slate-900">{nearest.title}</h2>
            <p className="text-sm text-slate-600">
              Batas akhir:{" "}
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {formatDateWib(nearest.date)}
              </span>{" "}
              (WIB)
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="min-w-[128px] rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-center">
              <div className="font-mono text-3xl font-bold tabular-nums text-indigo-700">
                {daysLeft !== null && daysLeft >= 0 ? `H-${daysLeft}` : "Lewat"}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                Hari Tersisa (WIB)
              </div>
            </div>
            <Link
              href="/calendar"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Lihat Kalender
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      ) : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Progres Tugas"
          value={`${data.tasks.percent}%`}
          hint={`${data.tasks.done}/${data.tasks.total} selesai`}
          percent={data.tasks.percent}
        />
        <KpiCard
          label="Progres Dokumen"
          value={`${data.documents.percent}%`}
          hint={data.documents.label}
          percent={data.documents.percent}
          barClass="bg-emerald-600"
        />
        <KpiCard
          label="IELTS Academic (Tryout)"
          value={
            ielts?.mockTests[0]?.overall != null
              ? ielts.mockTests[0].overall.toFixed(1)
              : "—"
          }
          hint={`Target ${ielts?.targetScore ?? "—"}`}
        />
        <KpiCard
          label="Review Queue Worker"
          value={String(data.pendingReviewCount)}
          hint={
            data.pendingReviewCount > 0 ? "Perlu tinjauan Owner" : "Semua bersih"
          }
        />
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <DeadlinesWidget deadlines={data.deadlines} />
        <ApplicationSummary counts={data.applications} />
        <PrepProgressWidget
          modules={data.prepModules}
          weeklyHours={data.weeklyHours.thisWeekHours}
          lastFourWeeks={data.weeklyHours.lastFourWeeks}
          recentScores={data.recentScores}
          scoreComparison={data.scoreComparison}
          preparingGre={data.preparingGre}
          greRequiredCount={data.greRequiredCount}
        />
        {user?.role === "OWNER" ? <QuickActions /> : null}
      </div>
    </section>
  );
}

function KpiCard({
  label,
  value,
  hint,
  percent,
  barClass = "bg-indigo-600",
}: {
  label: string;
  value: string;
  hint: string;
  percent?: number;
  barClass?: string;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="flex items-baseline justify-between gap-3">
        <div className="font-mono text-2xl font-bold tabular-nums text-slate-900">
          {value}
        </div>
        <div className="text-xs text-slate-500">{hint}</div>
      </div>
      {typeof percent === "number" ? (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${barClass}`}
            style={{ width: `${percent}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
