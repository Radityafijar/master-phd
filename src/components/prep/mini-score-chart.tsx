export function MiniScoreChart({
  scores,
  current,
  target,
}: {
  scores: number[];
  current: number | null;
  target: number | null;
}) {
  const width = 160;
  const height = 40;
  const max = Math.max(...scores, target ?? 0, 1);
  const min = Math.min(...scores, 0);
  const points = scores
    .map((score, index) => {
      const x = scores.length === 1 ? width / 2 : (index / (scores.length - 1)) * width;
      const y = height - ((score - min) / (max - min || 1)) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div data-testid="mini-score-chart">
      {scores.length === 0 ? (
        <p className="text-xs text-slate-500">Belum ada skor tryout.</p>
      ) : (
        <svg viewBox={`0 0 ${width} ${height}`} className="h-10 w-40" aria-label="Mini score chart">
          <polyline fill="none" stroke="#4f46e5" strokeWidth="2" points={points} />
        </svg>
      )}
      <p className="mt-1 text-xs text-slate-600">
        Saat ini {current ?? "—"} / Target {target ?? "—"}
      </p>
    </div>
  );
}
