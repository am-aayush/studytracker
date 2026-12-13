import { useCallback, useEffect, useState } from "react";
import type { AnalyticsRange, StudentAnalytics } from "@/types";
import { analyticsService } from "@/services/analyticsService";
import { StudentAnalyticsGrid } from "@/features/analytics/StudentAnalyticsGrid";
import { ChartGridSkeleton, ErrorState } from "@/components/ui/PageStatus";
import { cn } from "@/utils/cn";

const RANGES: Array<{ value: AnalyticsRange; label: string }> = [
  { value: "7d", label: "7 Days" },
  { value: "30d", label: "30 Days" },
];

export function AnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [data, setData] = useState<StudentAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.getStudentAnalytics(range);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <div className="rounded-xl bg-slate-200/60 p-1">
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRange(r.value)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-bold",
                range === r.value ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <ChartGridSkeleton count={4} />
      ) : error || !data ? (
        <ErrorState
          message={error ?? "Unable to load analytics"}
          onRetry={() => void loadData()}
        />
      ) : (
        <StudentAnalyticsGrid data={data} />
      )}
    </div>
  );
}
