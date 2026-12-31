import { notFound } from "next/navigation";
import Link from "next/link";
import { getScholarshipById } from "@/lib/queries/scholarships";
import { FundingPriorityBadge } from "@/components/programs/funding-priority-badge";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { formatDateWib } from "@/lib/dates";

export default async function ScholarshipDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const scholarship = await getScholarshipById(id);
  if (!scholarship) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={scholarship.name} />
      <PageHeader
        title={scholarship.name}
        description={`Penyedia: ${scholarship.provider ?? "—"}`}
      />
      <FundingPriorityBadge priority={scholarship.fundingPriority} />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-sm text-slate-600">
            Negara tujuan: {scholarship.targetCountries ?? "Tidak terikat satu universitas"}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Cakupan: {scholarship.tuitionCoverage ?? "—"}
          </p>
          <p className="text-sm text-slate-600">
            Stipend: {scholarship.livingStipend ?? "—"}
          </p>
          <p className="text-sm text-slate-600">
            Deadline: {formatDateWib(scholarship.deadline)}
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold">Program terhubung</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {scholarship.programs.map((link) => (
              <li key={link.programId}>
                <Link href={`/programs/${link.program.id}`} className="text-indigo-700">
                  {link.program.name}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
