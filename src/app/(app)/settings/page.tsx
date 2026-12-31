import { requireOwnerPage } from "@/lib/owner-page";
import { listWorkerClients } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";

export default async function SettingsPage() {
  const user = await requireOwnerPage();
  const workers = await listWorkerClients();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Pengaturan"
        description="Akun Owner dan klien worker. Pengelolaan pengguna serta rotasi kunci menyusul pada issue #54."
      />
      <Card>
        <h2 className="font-semibold">Akun saat ini</h2>
        <p className="mt-2 text-sm text-slate-600">{user.name}</p>
        <p className="text-sm text-slate-600">{user.email}</p>
        <p className="text-sm text-slate-600">Peran: {user.role}</p>
      </Card>
      {workers.length === 0 ? (
        <EmptyState
          title="Belum ada worker client"
          description="WorkerClient akan dikelola di MVP 4. Secret HMAC tidak ditampilkan di halaman ini."
        />
      ) : (
        <div className="space-y-3">
          {workers.map((worker) => (
            <Card key={worker.id}>
              <h2 className="font-semibold">{worker.name}</h2>
              <p className="text-sm text-slate-600">
                Key ID: {worker.keyId} · {worker.active ? "Aktif" : "Nonaktif"}
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
