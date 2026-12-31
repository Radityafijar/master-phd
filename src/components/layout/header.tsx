"use client";

import { Clock } from "lucide-react";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/auth";
import { MobileNavButton } from "@/components/layout/mobile-nav";
import { UserMenu } from "@/components/layout/user-menu";
import { ROUTE_TITLES } from "@/components/layout/nav-items";

type HeaderProps = {
  user: SessionUser;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
};

export function Header({
  user,
  mobileOpen,
  onMobileOpenChange,
}: HeaderProps) {
  const pathname = usePathname();
  const title =
    ROUTE_TITLES[pathname] ??
    (pathname.startsWith("/programs/")
      ? "Detail Program"
      : pathname.startsWith("/prep/")
        ? "Detail Modul Persiapan"
        : pathname.startsWith("/scholarships/")
          ? "Detail Beasiswa"
          : pathname.startsWith("/applications/")
            ? "Detail Aplikasi"
            : pathname.startsWith("/deadlines/")
              ? "Detail Deadline"
              : "Grad School PM");

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <MobileNavButton open={mobileOpen} onOpenChange={onMobileOpenChange} />
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden whitespace-nowrap text-slate-400 sm:inline">
              Grad School PM — Raditya
            </span>
            <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
              /
            </span>
            <span className="truncate font-semibold text-slate-900">{title}</span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden items-center gap-1.5 whitespace-nowrap font-mono text-xs text-slate-500 tabular-nums md:flex">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>Zona WIB (Asia/Jakarta)</span>
        </div>
        <UserMenu user={user} />
      </div>
    </header>
  );
}
