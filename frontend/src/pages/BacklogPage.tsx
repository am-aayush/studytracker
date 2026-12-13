import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import type {
  BacklogStatus,
  BacklogSummary,
  CreateBacklogPayload,
  SubjectName,
  SubjectWithChapters,
} from "@/types";
import { backlogService } from "@/services/backlogService";
import { curriculumService } from "@/services/curriculumService";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { BacklogSummaryBanner } from "@/features/backlog/BacklogSummaryBanner";
import { BacklogList } from "@/features/backlog/BacklogList";
import { AddBacklogModal } from "@/features/backlog/AddBacklogModal";
import {
  BannerSkeleton,
  EmptyState,
  ErrorState,
  ListSkeleton,
} from "@/components/ui/PageStatus";

export function BacklogPage() {
  const [summary, setSummary] = useState<BacklogSummary | null>(null);
  const [subjects, setSubjects] = useState<SubjectWithChapters[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<"All" | SubjectName>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | BacklogStatus>("All");
  const [adding, setAdding] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [backlogData, curriculum] = await Promise.all([
        backlogService.getBacklog(),
        curriculumService.getCurriculum(),
      ]);
      setSummary(backlogData);
      setSubjects(curriculum);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load backlog");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleMarkDone = async (id: string) => {
    try {
      await backlogService.updateBacklog(id, { status: "COMPLETED", remainingHours: 0 });
      await loadData();
      toast.success("Backlog item completed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update backlog item");
    }
  };

  const handleAddBacklog = async (payload: CreateBacklogPayload) => {
    try {
      await backlogService.addBacklog(payload);
      await loadData();
      toast.success("Backlog item added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add backlog item");
    }
  };

  if (loading && !summary) {
    return (
      <div className="space-y-6">
        <BannerSkeleton />
        <ListSkeleton rows={4} />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <ErrorState
        message={error ?? "Unable to load backlog"}
        onRetry={() => void loadData()}
      />
    );
  }

  const filteredItems = summary.items.filter(
    (item) =>
      (subjectFilter === "All" || item.subjectName === subjectFilter) &&
      (statusFilter === "All" || item.status === statusFilter),
  );

  return (
    <div className="space-y-6">
      <BacklogSummaryBanner summary={summary} />

      <div className="flex flex-col justify-between gap-3 md:flex-row">
        <div className="flex flex-wrap gap-2">
          <select
            className={inputClass + " !w-auto"}
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as "All" | SubjectName)}
          >
            <option value="All">All</option>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Mathematics">Mathematics</option>
          </select>
          <select
            className={inputClass + " !w-auto"}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | BacklogStatus)}
          >
            <option value="All">All</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
        <Button onClick={() => setAdding(true)}>
          <Plus size={17} />
          Add Backlog
        </Button>
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          title="No backlog items found"
          description="You have no pending backlog matching the selected filters."
        />
      ) : (
        <BacklogList items={filteredItems} onMarkDone={(id) => void handleMarkDone(id)} />
      )}

      {adding && (
        <AddBacklogModal
          subjects={subjects}
          onClose={() => setAdding(false)}
          onAdd={handleAddBacklog}
        />
      )}
    </div>
  );
}
