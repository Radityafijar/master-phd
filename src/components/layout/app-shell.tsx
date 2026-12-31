"use client";

import { useState, type ReactNode } from "react";
import type { SessionUser } from "@/lib/auth";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { BreadcrumbProvider } from "@/components/layout/breadcrumb-context";

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <BreadcrumbProvider>
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white md:block">
        <div className="border-b border-slate-200 px-4 py-4 text-sm font-semibold text-slate-900">
          Grad School PM
        </div>
        <Sidebar role={user.role} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          user={user}
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
        />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
    </BreadcrumbProvider>
  );
}
