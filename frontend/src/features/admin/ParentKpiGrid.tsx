import type { AdminAnalytics } from "@/types";
import { Card } from "@/components/ui/Card";
import { Pill, type PillTone } from "@/components/ui/Pill";

interface ParentKpiGridProps {
  analytics: AdminAnalytics;
}

export function ParentKpiGrid({ analytics }: ParentKpiGridProps) {
  const planPct =
    analytics.weeklyPlannedHours > 0
      ? Math.round((analytics.weeklyActualHours / analytics.weeklyPlannedHours) * 100)
      : 0;

  const cards: Array<{ value: string; label: string; delta: string; tone: PillTone }> = [
    {
      value: `${analytics.pendingBacklogHours} hrs`,
      label: "Pending backlog",
      delta: `${analytics.backlogWeeklyDelta}h this week`,
      tone: "emerald",
    },
    {
      value: `${analytics.weeklyActualHours}h / ${analytics.weeklyPlannedHours}h`,
      label: "Weekly study hours",
      delta: `${planPct}% of plan`,
      tone: "indigo",
    },
    {
      value: `${analytics.taskCompletionRate}%`,
      label: "Task completion rate",
      delta: `${analytics.partialTaskCount} partial tasks`,
      tone: "amber",
    },
    {
      value: `${analytics.testAttendanceRate}% attended`,
      label: "Test attendance & avg",
      delta: `${analytics.testAverageScore}% average`,
      tone: "slate",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => (
        <Card key={c.label} className="p-5">
          <p className="text-2xl font-black tracking-tight">{c.value}</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">{c.label}</p>
          <div className="mt-3">
            <Pill tone={c.tone}>{c.delta}</Pill>
          </div>
        </Card>
      ))}
    </div>
  );
}
