import Link from "next/link";
import { Card } from "@/components/ui/card";

export function QuickActions() {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900">Aksi Cepat</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href="/programs"
          className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          Tambah Program
        </Link>
        <Link
          href="/tasks/board"
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Buat Tugas
        </Link>
        <Link
          href="/prep"
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Catat Belajar
        </Link>
      </div>
    </Card>
  );
}
