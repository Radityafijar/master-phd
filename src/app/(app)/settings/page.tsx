import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { SettingsPanels } from "@/components/settings/settings-panels";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const isOwner = user.role === "OWNER";
  const [users, workers] = isOwner
    ? await Promise.all([
        prisma.user.findMany({
          select: { id: true, email: true, name: true, role: true },
          orderBy: { createdAt: "asc" },
        }),
        prisma.workerClient.findMany({
          select: { id: true, name: true, keyId: true, active: true, createdAt: true },
          orderBy: { createdAt: "desc" },
        }),
      ])
    : [[], []];

  return (
    <section className="space-y-6">
      <PageHeader
        title="Pengaturan"
        description={
          isOwner
            ? "Profil, kata sandi, akun Viewer, klien worker, dan ekspor data. Secret worker hanya ditampilkan sekali."
            : "Profil dan kata sandi akun Anda. Pengelolaan pengguna dan worker hanya untuk Owner."
        }
      />
      <SettingsPanels
        profile={{ name: user.name, email: user.email, role: user.role }}
        users={users}
        workers={workers.map((worker) => ({
          ...worker,
          createdAt: worker.createdAt.toISOString(),
        }))}
        isOwner={isOwner}
      />
    </section>
  );
}
