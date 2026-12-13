import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export type PillTone = "slate" | "indigo" | "emerald" | "amber" | "rose";

const TONE_STYLES: Record<PillTone, string> = {
  slate: "bg-slate-100 text-slate-600",
  indigo: "bg-indigo-50 text-indigo-700",
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  rose: "bg-rose-50 text-rose-700",
};

interface PillProps {
  children: ReactNode;
  tone?: PillTone;
  className?: string;
}

export function Pill({ children, tone = "slate", className }: PillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        TONE_STYLES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
