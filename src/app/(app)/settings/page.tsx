import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { PlaceholderPage } from "@/components/layout/placeholder-page";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "OWNER") {
    redirect("/");
  }

  return (
    <PlaceholderPage
      title="Pengaturan"
      description="Pengaturan akun dan worker tersedia pada MVP 4."
    />
  );
}
