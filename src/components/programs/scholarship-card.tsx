import { Card } from "@/components/ui/card";

type ScholarshipInfo = {
  id: string;
  name: string;
  tuitionCoverage: string | null;
  livingStipend: string | null;
  otherBenefits: string | null;
};

export function ScholarshipCard({ scholarship }: { scholarship: ScholarshipInfo }) {
  return (
    <Card>
      <h3 className="font-medium">{scholarship.name}</h3>
      <p className="mt-1 text-sm text-slate-600">
        Cakupan: {scholarship.tuitionCoverage ?? "—"}
      </p>
      <p className="text-sm text-slate-600">
        Stipend: {scholarship.livingStipend ?? "—"}
      </p>
      <p className="text-sm text-slate-600">
        Manfaat: {scholarship.otherBenefits ?? "—"}
      </p>
    </Card>
  );
}
