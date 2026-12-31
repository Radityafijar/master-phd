"use client";

import { Menu, X } from "lucide-react";
import type { Role } from "@prisma/client";
import { Sidebar } from "@/components/layout/sidebar";

type MobileNavButtonProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MobileNavButton({ open, onOpenChange }: MobileNavButtonProps) {
  return (
    <button
      type="button"
      className="-ml-1.5 rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
      aria-label={open ? "Tutup navigasi" : "Buka navigasi"}
      onClick={() => onOpenChange(!open)}
    >
      {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
    </button>
  );
}

type MobileNavDrawerProps = {
  role: Role;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MobileNavDrawer({
  role,
  open,
  onOpenChange,
}: MobileNavDrawerProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        className="absolute inset-0 z-0 bg-slate-900/45"
        aria-label="Tutup overlay navigasi"
        onClick={() => onOpenChange(false)}
      />
      <aside
        role="complementary"
        className="absolute left-0 top-0 z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
          <span className="text-sm font-bold text-slate-900">Grad School PM</span>
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Tutup navigasi"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <Sidebar role={role} onNavigate={() => onOpenChange(false)} />
        </div>
      </aside>
    </div>
  );
}
