import { listFamilySupportPrograms } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";

export default async function FamilyPage() {
  const programs = await listFamilySupportPrograms();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Budget & Keluarga"
        description="Matriks dukungan keluarga memakai field Program.familySupport. Pelacakan budget penuh menyusul pada issue #34–#35 karena belum ada model Budget."
      />
      <EmptyState
        title="Pelacakan budget belum tersedia"
        description="Schema saat ini belum memiliki model Budget. Halaman ini menampilkan dukungan keluarga per program yang sudah tercatat."
      />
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
