import { listFamilySupportPrograms } from "@/lib/queries/later";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";

export default async function FamilyPage() {
  const [programs, budgetItems] = await Promise.all([
    listFamilySupportPrograms(),
    prisma.budgetItem.findMany({ orderBy: { targetDate: "asc" } }),
  ]);
  const estimated = budgetItems.reduce((sum, item) => sum + item.estimatedIdr, 0);
  const actual = budgetItems.reduce((sum, item) => sum + item.actualIdr, 0);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Budget & Keluarga"
        description="Biaya pra-keberangkatan dan matriks dukungan keluarga per program."
      />
      {budgetItems.length === 0 ? (
        <EmptyState
          title="Belum ada item budget"
          description="Seed [SAMPLE] akan mengisi contoh biaya tes dan dokumen."
        />
      ) : (
        <Card>
          <h2 className="font-semibold">Ringkasan budget</h2>
          <p className="mt-2 text-sm">Estimasi: Rp{estimated.toLocaleString("id-ID")}</p>
          <p className="text-sm">Aktual: Rp{actual.toLocaleString("id-ID")}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {budgetItems.map((item) => (
              <li key={item.id}>
                {item.name} · {item.category} · Rp{item.estimatedIdr.toLocaleString("id-ID")}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {programs.length === 0 ? (
        <EmptyState
          title="Belum ada data dukungan keluarga"
          description="Isi Program.familySupport pada data riset untuk menampilkan matriks."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {programs.map((program) => (
            <Card key={program.id}>
              <h2 className="font-semibold">{program.name}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {program.university.name} · {program.university.country}
              </p>
              <p className="mt-2 text-sm text-slate-700">{program.familySupport}</p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
