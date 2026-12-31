import { requireOwnerPage } from "@/lib/owner-page";
import { listPrepModulesDetailed } from "@/lib/queries/prep";
import { getWeeklyHours } from "@/lib/queries/weekly-hours";
import { PageHeader } from "@/components/ui/page-header";
import { PrepModuleForm } from "@/components/prep/prep-module-form";
import { PrepOverview } from "@/components/prep/prep-overview";
import { toDateInputValue } from "@/lib/dates";

export default async function PrepPage() {
  await requireOwnerPage();
  const [modules, weekly] = await Promise.all([listPrepModulesDetailed(), getWeeklyHours()]);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Persiapan Belajar"
        description="Modul IELTS, GRE, SOP, sesi belajar, tryout, dan jam belajar mingguan."
      />
      <PrepModuleForm />
      <PrepOverview
        weekly={weekly}
        modules={modules.map((prepModule) => ({
          id: prepModule.id,
          type: prepModule.type,
          title: prepModule.title,
          targetScore: prepModule.targetScore,
          targetDate: prepModule.targetDate ? toDateInputValue(prepModule.targetDate) : null,
          status: prepModule.status,
          checklistProgress: prepModule.checklistProgress,
          checklistPercent: prepModule.checklistPercent,
          latestScoreLabel: prepModule.latestScoreLabel,
        }))}
      />
    </section>
  );
}
