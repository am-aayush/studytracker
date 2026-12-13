import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import toast from "react-hot-toast";
import type {
  BacklogItem,
  CreateTaskPayload,
  DailyPlan,
  StudyTask,
  SubjectWithChapters,
  TaskStatus,
} from "@/types";
import { useUiStore } from "@/store/uiStore";
import { plannerService } from "@/services/plannerService";
import { curriculumService } from "@/services/curriculumService";
import { backlogService } from "@/services/backlogService";
import { Button } from "@/components/ui/Button";
import { DailyStatsBar } from "@/features/planner/DailyStatsBar";
import { TaskCard } from "@/features/planner/TaskCard";
import { TaskFormModal } from "@/features/planner/TaskFormModal";
import { ReflectionCard } from "@/features/planner/ReflectionCard";
import { EmptyState, ErrorState, ListSkeleton, StatsSkeleton } from "@/components/ui/PageStatus";
import { formatDisplayDate, getTodayDateString } from "@/utils/date";

export function TodayPage() {
  const activeDate = useUiStore((s) => s.activeDate);
  const shiftActiveDate = useUiStore((s) => s.shiftActiveDate);

  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [subjects, setSubjects] = useState<SubjectWithChapters[]>([]);
  const [backlogItems, setBacklogItems] = useState<BacklogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dailyPlan, curriculum, backlog] = await Promise.all([
        plannerService.getDailyPlan(activeDate),
        curriculumService.getCurriculum(),
        backlogService.getBacklog(),
      ]);
      setPlan(dailyPlan);
      setSubjects(curriculum);
      setBacklogItems(backlog.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load daily plan");
    } finally {
      setLoading(false);
    }
  }, [activeDate]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateTask = async (payload: CreateTaskPayload) => {
    try {
      await plannerService.createTask(activeDate, payload);
      await loadData();
      toast.success("Task added to plan");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add task");
    }
  };

  const handleStatusChange = async (task: StudyTask, status: TaskStatus) => {
    try {
      await plannerService.updateTask(task.id, {
        status,
        actualHours: status === "COMPLETED" ? task.plannedHours : task.actualHours,
      });
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const handlePartialUpdate = async (
    taskId: string,
    actualHours: number,
    slipReason?: string | null,
  ) => {
    try {
      await plannerService.updateTask(taskId, {
        status: "PARTIAL",
        actualHours,
        slipReason,
      });
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const handleSaveNote = async (note: string) => {
    try {
      const updated = await plannerService.saveDailyNote(activeDate, note);
      setPlan(updated);
      toast.success("Reflection saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save reflection");
    }
  };

  const tasks = plan?.tasks ?? [];
  const isToday = activeDate === getTodayDateString();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous day"
            onClick={() => shiftActiveDate(-1)}
            className="rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="min-w-48 text-center">
            <p className="text-xs font-semibold text-indigo-600">
              {isToday ? "TODAY" : "SELECTED DATE"}
            </p>
            <p className="font-bold">{formatDisplayDate(activeDate)}</p>
          </div>
          <button
            type="button"
            aria-label="Next day"
            onClick={() => shiftActiveDate(1)}
            className="rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <Button onClick={() => setAdding(true)}>
          <Plus size={17} />
          Add Task
        </Button>
      </div>

      {loading && !plan ? (
        <>
          <StatsSkeleton count={4} />
          <ListSkeleton rows={3} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadData()} />
      ) : (
        <>
          <DailyStatsBar tasks={tasks} streakDays={plan?.streakDays ?? 0} />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Today’s tasks</h2>
              <span className="text-sm text-slate-400">{tasks.length} items</span>
            </div>
            {tasks.length === 0 ? (
              <EmptyState
                title="No tasks planned yet"
                description="Click Add Task to plan your live classes, backlog, or practice for this day."
              />
            ) : (
              tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStatusChange={(t, s) => void handleStatusChange(t, s)}
                  onPartialUpdate={(id, hrs, reason) => void handlePartialUpdate(id, hrs, reason)}
                />
              ))
            )}
          </div>

          <ReflectionCard initialNote={plan?.dailyNote ?? null} onSave={handleSaveNote} />
        </>
      )}

      {adding && (
        <TaskFormModal
          subjects={subjects}
          backlogItems={backlogItems}
          onClose={() => setAdding(false)}
          onAdd={handleCreateTask}
        />
      )}
    </div>
  );
}
