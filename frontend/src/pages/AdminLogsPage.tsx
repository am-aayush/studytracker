import { useCallback, useEffect, useMemo, useState } from "react";
import type { DailyPlan } from "@/types";
import { plannerService } from "@/services/plannerService";
import { DailyLogInspector } from "@/features/admin/DailyLogInspector";
import { BannerSkeleton, ErrorState, ListSkeleton } from "@/components/ui/PageStatus";
import { getLast7Days, getTodayDateString } from "@/utils/date";

export function AdminLogsPage() {
  const today = useMemo(() => getTodayDateString(), []);
  const days = useMemo(() => getLast7Days(today), [today]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [planByDate, setPlanByDate] = useState<Record<string, DailyPlan>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const from = days[0]?.date ?? today;
    const to = days[days.length - 1]?.date ?? today;
    try {
      const plans = await plannerService.getHistory(from, to);
      const mapped: Record<string, DailyPlan> = {};
      for (const plan of plans) {
        mapped[plan.date] = plan;
      }
      setPlanByDate(mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load daily logs");
    } finally {
      setLoading(false);
    }
  }, [days, today]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading && Object.keys(planByDate).length === 0) {
    return (
      <div className="space-y-6">
        <BannerSkeleton />
        <ListSkeleton rows={4} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void loadData()} />;
  }

  return (
    <DailyLogInspector
      days={days}
      selectedDate={selectedDate}
      onSelectDate={setSelectedDate}
      planByDate={planByDate}
    />
  );
}
