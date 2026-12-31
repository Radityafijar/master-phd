"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function UserMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menu pengguna"
        onClick={() => setOpen((value) => !value)}
      >
        {user.name.slice(0, 1).toUpperCase()}
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
        >
          <p className="text-sm font-medium text-slate-900">{user.name}</p>
          <p className="text-xs text-slate-500">{user.email}</p>
          <div className="mt-2">
            <Badge tone={user.role === "OWNER" ? "indigo" : "gray"}>
              {user.role === "OWNER" ? "Owner • Akses Penuh" : "Viewer • Hanya Baca"}
            </Badge>
          </div>
          {user.role === "OWNER" ? (
            <Link
              href="/settings"
              className="mt-3 block rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
              onClick={() => setOpen(false)}
            >
              Pengaturan
            </Link>
          ) : null}
          <Button className="mt-3 w-full" variant="secondary" onClick={logout}>
            Logout
          </Button>
        </div>
      ) : null}
    </div>
  );
}
