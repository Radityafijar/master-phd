"use client";

import { Menu, X } from "lucide-react";
import type { Role } from "@prisma/client";
import { Sidebar } from "@/components/layout/sidebar";

type MobileNavProps = {
  role: Role;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MobileNav({ role, open, onOpenChange }: MobileNavProps) {
  return (
    <>
      <button
        type="button"
        className="rounded-md p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        aria-label={open ? "Tutup navigasi" : "Buka navigasi"}
        onClick={() => onOpenChange(!open)}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open ? (
        <div className="fixed inset-0 z-30 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Tutup overlay navigasi"
            onClick={() => onOpenChange(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <span className="text-sm font-semibold">Grad School PM</span>
              <button
                type="button"
                className="rounded-md p-1 text-slate-700 hover:bg-slate-100"
                aria-label="Tutup navigasi"
                onClick={() => onOpenChange(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Sidebar role={role} onNavigate={() => onOpenChange(false)} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
