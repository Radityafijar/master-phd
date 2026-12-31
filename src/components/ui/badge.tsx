import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "green" | "yellow" | "orange" | "gray" | "indigo" | "red" | "violet" | "blue";
};

export function Badge({ className, tone = "gray", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone === "green" && "border-emerald-200 bg-emerald-50 text-emerald-700",
        tone === "yellow" && "border-amber-200 bg-amber-50 text-amber-800",
        tone === "orange" && "border-orange-200 bg-orange-50 text-orange-700",
        tone === "gray" && "border-slate-200 bg-slate-50 text-slate-700",
        tone === "indigo" && "border-indigo-200 bg-indigo-50 text-indigo-700",
        tone === "red" && "border-rose-200 bg-rose-50 text-rose-700",
        tone === "violet" && "border-violet-200 bg-violet-50 text-violet-700",
        tone === "blue" && "border-blue-200 bg-blue-50 text-blue-700",
        className,
      )}
      {...props}
    />
  );
}
