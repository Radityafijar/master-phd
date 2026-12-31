"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  HeartHandshake,
  Kanban,
  LayoutDashboard,
  Menu,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { MobileNavDrawer } from "@/components/layout/mobile-nav";
import { BreadcrumbProvider } from "@/components/layout/breadcrumb-context";
import { isActivePath } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isOwner = user.role === "OWNER";

  const bottomItems = [
    { label: "Ringkas", href: "/", icon: LayoutDashboard },
    { label: "Program", href: "/programs", icon: GraduationCap },
    {
      label: isOwner ? "Kanban" : "Kalender",
      href: isOwner ? "/tasks/board" : "/calendar",
      icon: isOwner ? Kanban : CalendarDays,
    },
    {
      label: isOwner ? "Belajar" : "Keluarga",
      href: isOwner ? "/prep" : "/family",
      icon: isOwner ? BookOpen : HeartHandshake,
    },
  ];

  return (
    <BreadcrumbProvider>
      <div className="flex min-h-screen bg-slate-50 text-slate-900">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/90 bg-white lg:flex">
          <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-slate-200/80 px-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <GraduationCap className="h-4 w-4" />
            </div>
            <Link
              href="/"
              className="truncate text-[15px] font-bold tracking-tight text-slate-900"
            >
              Grad School PM
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto">
            <Sidebar role={user.role} />
          </div>
          <div className="shrink-0 border-t border-slate-200/80 bg-slate-50/70 p-3.5">
            <div className="text-xs font-semibold text-slate-900">{user.name}</div>
            <div className="text-[11px] text-slate-500">
              {isOwner ? "Owner • Akses Penuh" : "Viewer • Hanya Baca"}
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
          <Header
            user={user}
            mobileOpen={mobileOpen}
            onMobileOpenChange={setMobileOpen}
          />
          <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
            <div className="mb-4">
              <Breadcrumbs />
            </div>
            {children}
          </main>
        </div>

        <MobileNavDrawer
          role={user.role}
          open={mobileOpen}
          onOpenChange={setMobileOpen}
        />

        <nav
          aria-label="Navigasi cepat mobile"
          className="fixed inset-x-0 bottom-0 z-20 grid h-14 grid-cols-5 border-t border-slate-200 bg-white lg:hidden"
        >
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
                  active ? "text-indigo-600" : "text-slate-500",
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500"
          >
            <Menu className="h-4 w-4" />
            <span>Lainnya</span>
          </button>
        </nav>
      </div>
    </BreadcrumbProvider>
  );
}
