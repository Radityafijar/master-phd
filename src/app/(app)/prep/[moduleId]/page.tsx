import { notFound } from "next/navigation";
import { requireOwnerPage } from "@/lib/owner-page";
import { getPrepModuleById } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { formatDateWib } from "@/lib/dates";

export default async function PrepModuleDetailPage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  await requireOwnerPage();
  const { moduleId } = await params;
  const prepModule = await getPrepModuleById(moduleId);
  if (!prepModule) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={prepModule.title} />
      <PageHeader
        title={prepModule.title}
        description={prepModule.description ?? `${prepModule.type} · ${prepModule.status}`}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Checklist</h2>
          {prepModule.checklist.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Belum ada item checklist.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {prepModule.checklist.map((item) => (
                <li key={item.id}>
                  {item.done ? "✓" : "○"} {item.title}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="font-semibold">Tryout</h2>
          {prepModule.mockTests.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Belum ada skor tryout.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {prepModule.mockTests.map((test) => (
                <li key={test.id}>
                  {formatDateWib(test.takenAt)} · {test.overall ?? "—"}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}
