"use client";

import type { SessionUser } from "@/lib/auth";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { MobileNav } from "@/components/layout/mobile-nav";
import { UserMenu } from "@/components/layout/user-menu";

type HeaderProps = {
  user: SessionUser;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  currentLabel?: string;
};

export function Header({
  user,
  mobileOpen,
  onMobileOpenChange,
  currentLabel,
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        <MobileNav
          role={user.role}
          open={mobileOpen}
          onOpenChange={onMobileOpenChange}
        />
        <Breadcrumbs currentLabel={currentLabel} />
      </div>
      <UserMenu user={user} />
    </header>
  );
}
