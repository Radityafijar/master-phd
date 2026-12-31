import { Eye } from "lucide-react";

export function ViewerReadOnlyNotice({ pageName }: { pageName?: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <Eye className="h-4 w-4 shrink-0 text-indigo-600" />
      <span>
        Mode <strong>Viewer (Hanya Baca)</strong> aktif
        {pageName ? ` di halaman ${pageName}` : ""}. Seluruh tombol tambah, ubah, dan
        hapus disembunyikan.
      </span>
    </div>
  );
}
