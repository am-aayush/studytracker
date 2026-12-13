import { Check, Clock3, Flame, Target } from "lucide-react";
import type { StudyTask } from "@/types";
import { Card } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

interface DailyStatsBarProps {
  tasks: StudyTask[];
  streakDays?: number;
}

export function DailyStatsBar({ tasks, streakDays = 0 }: DailyStatsBarProps) {
  const planned = tasks.reduce((sum, t) => sum + t.plannedHours, 0);
  const actual = tasks.reduce((sum, t) => sum + t.actualHours, 0);
  const completedCount = tasks.filter((t) => t.status === "COMPLETED").length;

  const stats = [
    { value: `${planned}h`, label: "Planned hours", Icon: Clock3, tone: "indigo" as const },
    { value: `${actual}h`, label: "Actual hours", Icon: Target, tone: "indigo" as const },
    {
      value: `${completedCount}/${tasks.length}`,
      label: "Tasks completed",
      Icon: Check,
      tone: "emerald" as const,
    },
    {
      value: `${streakDays} ${streakDays === 1 ? "day" : "days"}`,
      label: "Current streak",
      Icon: Flame,
      tone: "amber" as const,
    },
  ];

  return (
    <Card className="grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden md:grid-cols-4 md:divide-y-0">
      {stats.map(({ value, label, Icon, tone }) => (
        <div key={label} className="flex items-center gap-3 p-4 md:p-5">
          <div
            className={cn(
              "grid h-10 w-10 place-items-center rounded-xl",
              tone === "emerald"
                ? "bg-emerald-50 text-emerald-600"
                : tone === "amber"
                  ? "bg-amber-50 text-amber-600"
                  : "bg-indigo-50 text-indigo-600",
            )}
          >
            <Icon size={19} />
          </div>
          <div>
            <p className="text-lg font-extrabold">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        </div>
      ))}
    </Card>
  );
}
