import { TrendingDown } from "lucide-react";
import type { BacklogSummary } from "@/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";

interface BacklogSummaryBannerProps {
  summary: BacklogSummary;
}

export function BacklogSummaryBanner({ summary }: BacklogSummaryBannerProps) {
  return (
    <Card className="overflow-hidden bg-white p-6 text-slate-900 sm:p-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-slate-500">TOTAL PENDING BACKLOG</p>
          <div className="mt-2 flex items-end gap-3">
            <span className="text-4xl font-black tracking-tight text-slate-950">
              {summary.totalPendingHours.toFixed(1)} hrs
            </span>
            <Pill tone="emerald">
              <TrendingDown size={13} className="mr-1" />
              {Math.abs(summary.weeklyDeltaHours)}h this week
            </Pill>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill>Physics {summary.bySubject.Physics}h</Pill>
          <Pill>Chemistry {summary.bySubject.Chemistry}h</Pill>
          <Pill>Maths {summary.bySubject.Mathematics}h</Pill>
        </div>
      </div>
    </Card>
  );
}
