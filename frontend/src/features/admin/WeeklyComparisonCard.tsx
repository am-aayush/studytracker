import type { AdminAnalytics } from "@/types";
import { Card } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

interface WeeklyComparisonCardProps {
  comparison: AdminAnalytics["weeklyComparison"];
}

export function WeeklyComparisonCard({ comparison }: WeeklyComparisonCardProps) {
  const rows = [
    {
      label: "Hours studied",
      current: `${comparison.hoursStudied.current}h`,
      previous: `${comparison.hoursStudied.previous}h`,
    },
    {
      label: "Backlog cleared",
      current: `${comparison.backlogCleared.current}h`,
      previous: `${comparison.backlogCleared.previous}h`,
    },
    {
      label: "Days logged",
      current: `${comparison.daysLogged.current} / 7`,
      previous: `${comparison.daysLogged.previous} / 7`,
    },
  ];

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-bold">Weekly comparison</h2>
      <div className="mt-5 grid divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {rows.map((row, i) => (
          <div key={row.label} className={cn("py-4 sm:px-6 sm:py-0", i === 0 && "sm:pl-0")}>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {row.label}
            </p>
            <div className="mt-3 flex items-end gap-5">
              <div>
                <p className="text-xs text-slate-400">This week</p>
                <b className="text-xl">{row.current}</b>
              </div>
              <div>
                <p className="text-xs text-slate-400">Last week</p>
                <b className="text-slate-500">{row.previous}</b>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
