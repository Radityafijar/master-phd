import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "green" | "yellow" | "orange" | "gray" | "indigo" | "red";
};

export function Badge({ className, tone = "gray", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        tone === "green" && "bg-emerald-100 text-emerald-800",
        tone === "yellow" && "bg-amber-100 text-amber-800",
        tone === "orange" && "bg-orange-100 text-orange-800",
        tone === "gray" && "bg-slate-100 text-slate-700",
        tone === "indigo" && "bg-indigo-100 text-indigo-800",
        tone === "red" && "bg-red-100 text-red-800",
        className,
      )}
      {...props}
    />
  );
}
