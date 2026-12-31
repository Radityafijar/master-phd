import Link from "next/link";
import { Card } from "@/components/ui/card";

export function ApplicationSummary({
  counts,
}: {
  counts: {
    researching: number;
    preparing: number;
    submitted: number;
    offered: number;
    total: number;
  };
}) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900">Ringkasan Aplikasi</h2>
      {counts.total === 0 ? (
        <p className="mt-3 text-sm text-slate-600">
          Belum ada aplikasi.{" "}
          <Link href="/programs" className="text-indigo-700">
            Lihat program
          </Link>
        </p>
      ) : (
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div>Researching: {counts.researching}</div>
          <div>Preparing: {counts.preparing}</div>
          <div>Submitted: {counts.submitted}</div>
          <div>Offered/Accepted: {counts.offered}</div>
        </dl>
      )}
    </Card>
  );
}
