export function DependencyLine({
  x1,
  y1,
  x2,
  y2,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  const mid = (x1 + x2) / 2;
  const path = `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
  return (
    <path
      d={path}
      fill="none"
      stroke="#4f46e5"
      strokeWidth="1.5"
      markerEnd="url(#gantt-arrow)"
      data-testid="dependency-line"
    />
  );
}
