import { notFound } from "next/navigation";
import Link from "next/link";
import { getScholarshipById } from "@/lib/queries/scholarships";
import { FundingPriorityBadge } from "@/components/programs/funding-priority-badge";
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
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">{scholarship.name}</h1>
      <FundingPriorityBadge priority={scholarship.fundingPriority} />
      <p className="text-sm text-slate-600">
        Penyedia: {scholarship.provider ?? "—"}
      </p>
      <p className="text-sm text-slate-600">
        Negara tujuan: {scholarship.targetCountries ?? "Tidak terikat satu universitas"}
      </p>
      <p className="text-sm text-slate-600">
        Cakupan: {scholarship.tuitionCoverage ?? "—"}
      </p>
      <p className="text-sm text-slate-600">
        Stipend: {scholarship.livingStipend ?? "—"}
      </p>
      <p className="text-sm text-slate-600">
        Deadline: {formatDateWib(scholarship.deadline)}
      </p>
      <div>
        <h2 className="font-medium">Program terhubung</h2>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {scholarship.programs.map((link) => (
            <li key={link.programId}>
              <Link href={`/programs/${link.program.id}`} className="text-indigo-700">
                {link.program.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
