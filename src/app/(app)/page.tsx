import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/queries/dashboard";
import { DeadlinesWidget } from "@/components/dashboard/deadlines-widget";
import { ApplicationSummary } from "@/components/dashboard/application-summary";
import { PrepProgressWidget } from "@/components/dashboard/prep-progress-widget";
import { QuickActions } from "@/components/dashboard/quick-actions";

export default async function DashboardPage() {
  const [user, data] = await Promise.all([getCurrentUser(), getDashboardData()]);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Ringkasan</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="order-1">
          <DeadlinesWidget deadlines={data.deadlines} />
        </div>
        <div className="order-2">
          <ApplicationSummary counts={data.applications} />
        </div>
        <div className="order-3">
          <PrepProgressWidget modules={data.prepModules} />
        </div>
        {user?.role === "OWNER" ? (
          <div className="order-4">
            <QuickActions />
          </div>
        ) : null}
      </div>
    </section>
  );
}
