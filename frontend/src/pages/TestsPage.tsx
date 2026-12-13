import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import type { CreateTestPayload, TestSummary } from "@/types";
import { testsService } from "@/services/testsService";
import { Button } from "@/components/ui/Button";
import { TestSummaryCards } from "@/features/tests/TestSummaryCards";
import { TestList } from "@/features/tests/TestList";
import { AddTestModal } from "@/features/tests/AddTestModal";
import {
  EmptyState,
  ErrorState,
  ListSkeleton,
  StatsSkeleton,
} from "@/components/ui/PageStatus";

export function TestsPage() {
  const [summary, setSummary] = useState<TestSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await testsService.getTests();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load assessments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleAddTest = async (payload: CreateTestPayload) => {
    try {
      await testsService.createTest(payload);
      await loadData();
      toast.success("Assessment recorded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to record assessment");
    }
  };

  if (loading && !summary) {
    return (
      <div className="space-y-6">
        <StatsSkeleton count={3} />
        <ListSkeleton rows={3} />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <ErrorState
        message={error ?? "Unable to load assessments"}
        onRetry={() => void loadData()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <TestSummaryCards summary={summary} />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Assessment history</h2>
          <p className="text-sm text-slate-500">PW Arjuna JEE tests</p>
        </div>
        <Button onClick={() => setAdding(true)}>
          <Plus size={17} />
          Log Test
        </Button>
      </div>

      {summary.records.length === 0 ? (
        <EmptyState
          title="No tests recorded yet"
          description="Click Log Test to record your first PW Arjuna minor or major test."
        />
      ) : (
        <TestList records={summary.records} />
      )}

      {adding && <AddTestModal onClose={() => setAdding(false)} onAdd={handleAddTest} />}
    </div>
  );
}
