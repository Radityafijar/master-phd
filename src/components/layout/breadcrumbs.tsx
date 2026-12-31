"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBreadcrumbLabel } from "@/components/layout/breadcrumb-context";

const LABELS: Record<string, string> = {
  programs: "Program",
  scholarships: "Beasiswa",
  deadlines: "Deadline",
  calendar: "Kalender",
  compare: "Perbandingan",
  tasks: "Tugas",
  board: "Kanban",
  timeline: "Timeline",
  applications: "Aplikasi",
  documents: "Dokumen",
  prep: "Persiapan",
  supervisors: "Supervisor",
  pipeline: "Pipeline",
  family: "Keluarga",
  goals: "Goals",
  review: "Review Queue",
  audit: "Audit Log",
  "research-jobs": "Research Jobs",
  settings: "Pengaturan",
  dashboard: "Ringkasan",
};

export function Breadcrumbs({ currentLabel }: { currentLabel?: string }) {
  const pathname = usePathname();
  const context = useBreadcrumbLabel();
  const label = currentLabel ?? context.currentLabel;
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = [
    { href: "/", label: "Ringkasan" },
    ...segments.map((segment, index) => {
      const href = `/${segments.slice(0, index + 1).join("/")}`;
      const isLast = index === segments.length - 1;
      return {
        href,
        label: isLast && label ? label : (LABELS[segment] ?? segment),
      };
    }),
  ];

  if (pathname === "/") {
    return (
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        Ringkasan
      </nav>
    );
  }

  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm">
      {crumbs.map((crumb, index) => (
        <span key={crumb.href} className="flex items-center gap-1">
          {index > 0 ? <span className="text-slate-400">&gt;</span> : null}
          {index === crumbs.length - 1 ? (
            <span className="font-medium text-slate-800">{crumb.label}</span>
          ) : (
            <Link href={crumb.href} className="text-indigo-700 hover:underline">
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
