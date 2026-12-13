import type { SlipReasonStat } from "@/types";
import { Card } from "@/components/ui/Card";
import { CHART_COLORS } from "@/components/charts/chartColors";

interface SlipReasonsCardProps {
  stats: SlipReasonStat[];
}

export function SlipReasonsCard({ stats }: SlipReasonsCardProps) {
  return (
    <Card className="p-5 sm:p-6">
      <h3 className="font-bold">Task consistency & slip reasons</h3>
      <p className="mt-1 text-xs text-slate-500">Why tasks were partial or pending</p>
      <div className="mt-6 space-y-5">
        {stats.length === 0 ? (
          <p className="text-sm text-slate-500">
            No partial or pending tasks with slip reasons in this range.
          </p>
        ) : (
          stats.map((item) => (
            <div key={item.reason}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium">{item.reason}</span>
                <b>{item.percentage}%</b>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.percentage}%`,
                    background: CHART_COLORS[item.tone],
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
