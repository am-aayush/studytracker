import type { StudentAnalytics } from "@/types";
import { ChartCard } from "@/components/ui/ChartCard";
import { PlannedVsActualChart } from "@/components/charts/PlannedVsActualChart";
import { BacklogTrendChart } from "@/components/charts/BacklogTrendChart";
import { TaskBreakdownChart } from "@/components/charts/TaskBreakdownChart";
import { SubjectProgressChart } from "@/components/charts/SubjectProgressChart";

interface StudentAnalyticsGridProps {
  data: StudentAnalytics;
}

export function StudentAnalyticsGrid({ data }: StudentAnalyticsGridProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <ChartCard title="Planned vs. actual study hours" subtitle="Daily focused study time">
        <PlannedVsActualChart data={data.hoursSeries} />
      </ChartCard>
      <ChartCard title="Backlog burn-down" subtitle="Pending hours across selected range">
        <BacklogTrendChart data={data.backlogTrend} tone="emerald" />
      </ChartCard>
      <ChartCard
        title="Task completion breakdown"
        subtitle={`${data.totalTasksInRange} tasks in selected range`}
      >
        <TaskBreakdownChart data={data.taskBreakdown} />
      </ChartCard>
      <ChartCard title="Subject-wise progress" subtitle="Syllabus and lecture completion">
        <SubjectProgressChart data={data.subjectProgress} />
      </ChartCard>
    </div>
  );
}
