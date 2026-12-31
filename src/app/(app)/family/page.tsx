import { getCurrentUser } from "@/lib/auth";
import { listBudgetItems, listFamilySupportPrograms } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { BudgetTracker } from "@/components/budget/budget-tracker";
import { FamilyMatrix } from "@/components/family/family-matrix";
import { ViewerReadOnlyNotice } from "@/components/ui/viewer-notice";

export default async function FamilyPage() {
  const [user, programs, budgetItems] = await Promise.all([
    getCurrentUser(),
    listFamilySupportPrograms(),
    listBudgetItems(),
  ]);
  const canMutate = user?.role === "OWNER";

  return (
    <section className="space-y-6">
      <PageHeader
        title="Budget & Keluarga"
        description="Biaya pra-keberangkatan dan matriks dukungan keluarga per negara."
      />
      {user?.role === "VIEWER" ? <ViewerReadOnlyNotice pageName="Budget & Keluarga" /> : null}
      <BudgetTracker
        items={budgetItems.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          estimatedIdr: item.estimatedIdr,
        }))}
        canMutate={canMutate}
      />
      <FamilyMatrix
        programs={programs.map((program) => ({
          name: program.name,
          shortlistTier: program.shortlistTier,
          familySupport: program.familySupport,
          remoteWorkRule: program.remoteWorkRule,
          university: { country: program.university.country },
        }))}
      />
    </section>
  );
}
