"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ChartPoint } from "@/lib/chart-data";
import { yDomainForType } from "@/lib/chart-data";
import { Button } from "@/components/ui/button";

const SECTION_COLORS: Record<string, string> = {
  listening: "#2563eb",
  reading: "#16a34a",
  writing: "#ea580c",
  speaking: "#7c3aed",
  verbal: "#2563eb",
  quant: "#16a34a",
  awa: "#7c3aed",
};

function scale(value: number, min: number, max: number, size: number) {
  if (max === min) return size / 2;
  return size - ((value - min) / (max - min)) * size;
}

export function ScoreTrendChart({
  type,
  targetScore,
  targetLabel,
  points,
  addHref,
}: {
  type: string;
  targetScore: number | null;
  targetLabel?: string | null;
  points: ChartPoint[];
  addHref?: string;
}) {
  const [showSections, setShowSections] = useState(type === "GRE");
  const [hover, setHover] = useState<ChartPoint | null>(null);
  const width = 560;
  const height = 240;
  const pad = 36;
  const rightPad = type === "GRE" ? 36 : 20;
  const domain = yDomainForType(type);
  const plotW = width - pad - rightPad;
  const plotH = height - pad * 2;

  const series = useMemo(() => {
    if (points.length === 0) return [];
    if (type === "GRE") {
      return ["verbal", "quant", "awa"];
    }
    if (showSections) {
      return Object.keys(SECTION_COLORS).filter((key) =>
        points.some((point) => point.sections[key] != null),
      );
    }
    return ["overall"];
  }, [points, showSections, type]);

  if (points.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5" data-testid="score-trend">
        <h2 className="font-semibold">Tren skor</h2>
        <p className="mt-2 text-sm text-slate-600">Record your first mock test to see trends</p>
        {addHref ? (
          <Link href={addHref} className="mt-2 inline-block text-sm text-indigo-700 hover:underline">
            Catat tryout
          </Link>
        ) : null}
      </section>
    );
  }

  function xFor(index: number) {
    if (points.length === 1) return pad + plotW / 2;
    return pad + (index / (points.length - 1)) * plotW;
  }

  function yFor(value: number, key: string) {
    if (type === "GRE" && key === "awa") {
      return pad + scale(value, 0, 6, plotH);
    }
    if (key === "overall" && type !== "GRE") {
      return pad + scale(value, domain.min, domain.max, plotH);
    }
    if (type === "GRE") {
      return pad + scale(value, 130, 170, plotH);
    }
    return pad + scale(value, domain.min, domain.max, plotH);
  }

  function valueFor(point: ChartPoint, key: string) {
    if (key === "overall") return point.overall;
    return point.sections[key] ?? null;
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5" data-testid="score-trend">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Tren skor</h2>
        {type !== "GRE" ? (
          <Button variant="secondary" onClick={() => setShowSections((value) => !value)}>
            Show Sections
          </Button>
        ) : null}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-3 w-full"
        role="img"
        aria-label="Score trend chart"
      >
        <line x1={pad} y1={pad} x2={pad} y2={height - pad} stroke="#cbd5e1" />
        <line
          x1={pad}
          y1={height - pad}
          x2={width - rightPad}
          y2={height - pad}
          stroke="#cbd5e1"
        />
        {type === "GRE" ? (
          <>
            <line
              x1={width - rightPad}
              y1={pad}
              x2={width - rightPad}
              y2={height - pad}
              stroke="#c4b5fd"
            />
            <text x={width - rightPad + 4} y={pad + 4} fontSize="11" fill="#7c3aed">
              6
            </text>
            <text x={width - rightPad + 4} y={height - pad} fontSize="11" fill="#7c3aed">
              0
            </text>
            <text x={width - rightPad - 8} y={14} fontSize="10" fill="#7c3aed">
              AWA
            </text>
          </>
        ) : null}
        {targetScore != null && type !== "GRE" ? (
          <>
            <line
              x1={pad}
              x2={width - rightPad}
              y1={yFor(targetScore, "overall")}
              y2={yFor(targetScore, "overall")}
              stroke="#64748b"
              strokeDasharray="4 4"
            />
            <text x={width - rightPad - 80} y={yFor(targetScore, "overall") - 6} fontSize="11" fill="#475569">
              Target: {targetLabel ?? targetScore}
            </text>
          </>
        ) : null}
        {series.map((key) => {
          const coords = points
            .map((point, index) => {
              const value = valueFor(point, key);
              if (value == null) return null;
              return `${xFor(index)},${yFor(value, key)}`;
            })
            .filter(Boolean)
            .join(" ");
          return (
            <polyline
              key={key}
              fill="none"
              stroke={key === "overall" ? "#4f46e5" : SECTION_COLORS[key] ?? "#4f46e5"}
              strokeWidth="2"
              points={coords}
            />
          );
        })}
        {points.map((point, index) => {
          const value = type === "GRE" ? point.sections.verbal ?? point.overall : point.overall;
          if (value == null && type !== "GRE") return null;
          const y = yFor(value ?? point.sections.quant ?? 0, type === "GRE" ? "verbal" : "overall");
          return (
            <circle
              key={point.date}
              cx={xFor(index)}
              cy={y}
              r="4"
              fill="#4f46e5"
              onMouseEnter={() => setHover(point)}
              onMouseLeave={() => setHover(null)}
            />
          );
        })}
        <text x={pad} y={height - 8} fontSize="11" fill="#64748b">
          Date
        </text>
        <text x={4} y={pad} fontSize="11" fill="#64748b">
          Score
        </text>
      </svg>
      {hover ? (
        <div className="mt-2 rounded-md bg-slate-50 p-2 text-xs text-slate-700" data-testid="score-tooltip">
          {hover.date} · overall {hover.overall ?? "—"}
          {Object.keys(hover.sections).length
            ? ` · ${Object.entries(hover.sections)
                .map(([key, value]) => `${key}: ${value}`)
                .join(", ")}`
            : ""}
        </div>
      ) : (
        <p className="mt-2 text-xs text-slate-500">Arahkan kursor ke titik untuk melihat detail.</p>
      )}
    </section>
  );
}
