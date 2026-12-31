import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getProgramById } from "@/lib/queries/programs";
import { ProgramDetail } from "@/components/programs/program-detail";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [program, user] = await Promise.all([getProgramById(id), getCurrentUser()]);
  if (!program) {
    notFound();
  }

  return (
    <>
      <SetBreadcrumbLabel label={program.name} />
      <ProgramDetail
        program={program}
        canCreateApplication={user?.role === "OWNER"}
      />
    </>
  );
}
