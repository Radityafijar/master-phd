import Link from "next/link";
import { Card } from "@/components/ui/card";

export function QuickActions() {
  return (
    <Card>
      <h2 className="text-lg font-semibold">Aksi Cepat</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href="/programs"
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm text-white"
        >
          Tambah Program
        </Link>
        <Link
          href="/tasks/board"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          Buat Tugas
        </Link>
        <Link
          href="/prep"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          Catat Belajar
        </Link>
      </div>
    </Card>
  );
}
