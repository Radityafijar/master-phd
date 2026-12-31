import Link from "next/link";
import { requireOwnerPage } from "@/lib/owner-page";
import { listPrepModules } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";

export default async function PrepPage() {
  await requireOwnerPage();
  const modules = await listPrepModules();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Persiapan Belajar"
        description="Modul IELTS, GRE, SOP, dan persiapan lain. Sesi belajar dan tryout menyusul pada issue #37–#42."
      />
      {modules.length === 0 ? (
        <EmptyState
          title="Belum ada modul persiapan"
          description="Model PrepModule sudah ada. Seed MVP 1 belum mengisi modul belajar."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {modules.map((prepModule) => (
            <Card key={prepModule.id}>
              <Link
                href={`/prep/${prepModule.id}`}
                className="font-semibold text-slate-900 hover:text-indigo-700"
              >
                {prepModule.title}
              </Link>
              <p className="mt-1 text-sm text-slate-600">
                {prepModule.type} · target {prepModule.targetScore ?? "—"}
              </p>
              <p className="text-xs text-slate-500">
                {prepModule.checklist.filter((item) => item.done).length}/
                {prepModule.checklist.length} checklist · {prepModule.mockTests.length} tryout
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
