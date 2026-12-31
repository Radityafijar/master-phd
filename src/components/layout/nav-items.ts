import type { Role } from "@prisma/client";
import type { LucideIcon } from "lucide-react";
import {
  Award,
  BookOpen,
  Bot,
  CalendarDays,
  ClipboardCheck,
  FileText,
  GanttChartSquare,
  GitCompare,
  GraduationCap,
  History,
  Kanban,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Target,
  Users,
  Wallet,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  ownerOnly?: boolean;
};

export type NavGroup = {
  heading: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    heading: "Utama",
    items: [
      { href: "/", label: "Ringkasan", icon: LayoutDashboard },
      { href: "/calendar", label: "Kalender", icon: CalendarDays },
      { href: "/family", label: "Budget & Keluarga", icon: Wallet },
    ],
  },
  {
    heading: "Riset & Shortlist",
    items: [
      { href: "/programs", label: "Program", icon: GraduationCap },
      { href: "/compare", label: "Perbandingan", icon: GitCompare },
      { href: "/scholarships", label: "Beasiswa", icon: Award },
      { href: "/supervisors", label: "Supervisor", icon: Users, ownerOnly: true },
    ],
  },
  {
    heading: "Project Management",
    items: [
      { href: "/goals", label: "Goals & Milestone", icon: Target },
      { href: "/tasks", label: "Daftar Tugas", icon: Kanban },
      { href: "/tasks/board", label: "Kanban Tugas", icon: Kanban },
      { href: "/tasks/timeline", label: "Timeline / Gantt", icon: GanttChartSquare },
      {
        href: "/applications",
        label: "Pipeline Aplikasi",
        icon: ClipboardCheck,
      },
      { href: "/documents", label: "Dokumen", icon: FileText, ownerOnly: true },
      { href: "/prep", label: "Persiapan Belajar", icon: BookOpen, ownerOnly: true },
    ],
  },
  {
    heading: "Worker AI & Sistem",
    items: [
      { href: "/research-jobs", label: "Research Jobs", icon: Bot, ownerOnly: true },
      { href: "/review", label: "Review Queue", icon: ShieldCheck, ownerOnly: true },
      { href: "/audit", label: "Audit Log", icon: History, ownerOnly: true },
      { href: "/settings", label: "Pengaturan", icon: Settings },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function navGroupsForRole(role: Role): NavGroup[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.ownerOnly || role === "OWNER"),
  })).filter((group) => group.items.length > 0);
}

export function navItemsForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.ownerOnly || role === "OWNER");
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  if (href === "/compare") {
    return pathname === "/compare" || pathname.startsWith("/programs/compare");
  }
  if (href === "/calendar") {
    return pathname === "/calendar" || pathname.startsWith("/deadlines");
  }
  if (href === "/tasks") {
    return pathname === "/tasks";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const ROUTE_TITLES: Record<string, string> = {
  "/": "Ringkasan",
  "/programs": "Program Studi",
  "/compare": "Perbandingan Program",
  "/programs/compare": "Perbandingan Program",
  "/scholarships": "Beasiswa",
  "/calendar": "Kalender Deadline",
  "/deadlines": "Deadline",
  "/goals": "Goals & Milestone",
  "/tasks": "Daftar Tugas",
  "/tasks/board": "Kanban Tugas",
  "/tasks/timeline": "Timeline / Gantt",
  "/applications": "Pipeline Aplikasi",
  "/applications/[id]": "Detail Aplikasi",
  "/documents": "Checklist Dokumen",
  "/prep": "Persiapan Belajar",
  "/supervisors": "Supervisor Outreach",
  "/supervisors/pipeline": "Pipeline Supervisor",
  "/family": "Budget & Keluarga",
  "/research-jobs": "Research Jobs",
  "/review": "Review Queue",
  "/audit": "Audit Log",
  "/settings": "Pengaturan",
  "/login": "Masuk",
};
