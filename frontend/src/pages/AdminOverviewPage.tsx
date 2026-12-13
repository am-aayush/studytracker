import { useCallback, useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import type { AdminAnalytics } from "@/types";
import { analyticsService } from "@/services/analyticsService";
import { ChartCard } from "@/components/ui/ChartCard";
import { BacklogTrendChart } from "@/components/charts/BacklogTrendChart";
import { PlannedVsActualChart } from "@/components/charts/PlannedVsActualChart";
import { TestPerformanceChart } from "@/components/charts/TestPerformanceChart";
import { ParentKpiGrid } from "@/features/admin/ParentKpiGrid";
import { WeeklyComparisonCard } from "@/features/admin/WeeklyComparisonCard";
import { SlipReasonsCard } from "@/features/admin/SlipReasonsCard";
import { ChartGridSkeleton, ErrorState, StatsSkeleton } from "@/components/ui/PageStatus";

export function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.getAdminAnalytics("7d");
      setAnalytics(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load parent overview");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading && !analytics) {
    return (
      <div className="space-y-6">
        <StatsSkeleton count={4} />
        <ChartGridSkeleton count={4} />
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <ErrorState
        message={error ?? "Unable to load parent overview"}
        onRetry={() => void loadData()}
      />
    );
  }

  return (
    <div className="space-y-6">
      {analytics.missedReflectionAlert && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <Clock3 className="mt-0.5 shrink-0" size={18} />
          <div>
            <p className="text-sm font-bold">Attention needed</p>
            <p className="mt-0.5 text-sm text-amber-700">{analytics.missedReflectionAlert}</p>
          </div>
        </div>
      )}

      <ParentKpiGrid analytics={analytics} />

      <WeeklyComparisonCard comparison={analytics.weeklyComparison} />

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard
          title="Backlog accumulation vs. reduction"
          subtitle="Pending hours over the last seven days"
        >
          <BacklogTrendChart data={analytics.backlogTrend} tone="rose" />
        </ChartCard>
        <ChartCard title="Daily planned vs. actual hours" subtitle="Current week">
          <PlannedVsActualChart data={analytics.hoursSeries} />
        </ChartCard>
        <SlipReasonsCard stats={analytics.slipReasons} />
        <ChartCard title="Test performance history" subtitle="Percentage score over time">
          <TestPerformanceChart data={analytics.testPerformance} />
        </ChartCard>
      </div>
    </div>
  );
}
