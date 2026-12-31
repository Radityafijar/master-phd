export default function AppLoading() {
  return (
    <div className="animate-pulse space-y-3" role="status" aria-live="polite">
      <div className="h-8 w-48 rounded bg-slate-200" />
      <div className="h-24 rounded bg-slate-200" />
      <p className="text-sm text-slate-500">Memuat halaman...</p>
    </div>
  );
}
