import Link from "next/link";
import { fundingPriorityLabel } from "@/lib/funding";
import { formatDateWib } from "@/lib/dates";

type CompareProgram = {
  id: string;
  name: string;
  level: string;
  fundingPriority: number | null;
  stipend: string | null;
  deadline: Date | null;
  familySupport: string | null;
  remoteWorkRule: string | null;
  university: { name: string; country: string };
  requirements: unknown[];
  scholarships: Array<{ scholarship: { name: string } }>;
};

const ROWS: Array<{
  label: string;
  value: (program: CompareProgram) => string;
}> = [
  { label: "University", value: (program) => program.university.name },
  { label: "Country", value: (program) => program.university.country },
  { label: "Level", value: (program) => program.level },
  {
    label: "Funding Priority",
    value: (program) => fundingPriorityLabel(program.fundingPriority),
  },
  {
    label: "Scholarship",
    value: (program) =>
      program.scholarships.map((item) => item.scholarship.name).join(", ") || "—",
  },
  { label: "Stipend", value: (program) => program.stipend ?? "—" },
  {
    label: "Application Deadline",
    value: (program) => formatDateWib(program.deadline),
  },
  {
    label: "Requirements Count",
    value: (program) => String(program.requirements.length),
  },
  { label: "Family Support", value: (program) => program.familySupport ?? "—" },
  {
    label: "Remote Work Policy",
    value: (program) => program.remoteWorkRule ?? "—",
  },
];

export function ComparisonTable({ programs }: { programs: CompareProgram[] }) {
  const bestPriority = Math.min(
    ...programs
      .map((program) => program.fundingPriority)
      .filter((value): value is number => value != null),
  );

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border-b border-slate-200 bg-slate-50 p-3 text-left">Aspek</th>
            {programs.map((program) => (
              <th key={program.id} className="border-b border-slate-200 p-3 text-left">
                <div className="flex items-start justify-between gap-2">
                  <span>{program.name}</span>
                  <Link
                    href={`/programs/compare?ids=${programs
                      .filter((item) => item.id !== program.id)
                      .map((item) => item.id)
                      .join(",")}`}
                    aria-label={`Hapus ${program.name}`}
                  >
                    ×
                  </Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label}>
              <th className="border-b border-slate-100 bg-slate-50 p-3 text-left font-medium">
                {row.label}
              </th>
              {programs.map((program) => {
                const highlight =
                  row.label === "Funding Priority" &&
                  program.fundingPriority === bestPriority;
                return (
                  <td
                    key={program.id}
                    className={`border-b border-slate-100 p-3 ${
                      highlight ? "bg-emerald-50 font-medium" : ""
                    }`}
                  >
                    {row.value(program)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
