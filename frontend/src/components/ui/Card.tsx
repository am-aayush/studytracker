import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  const hasCustomBg = Boolean(className && /\bbg-/.test(className));
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200",
        !hasCustomBg && "bg-white",
        className,
      )}
    >
      {children}
    </div>
  );
}
