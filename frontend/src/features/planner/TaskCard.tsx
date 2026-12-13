import type { StudyTask, TaskCategory, TaskStatus } from "@/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/utils/cn";

export const TASK_CATEGORY_LABELS: Record<TaskCategory, string> = {
  LIVE_CLASS: "Live Class",
  BACKLOG_CLASS: "Backlog Class",
  DPP_PRACTICE: "DPP / Practice",
  REVISION: "Revision",
  TEST: "Test",
  GENERAL: "General",
};

const SLIP_REASONS = [
  "Distraction / Reels",
  "Underestimated Time",
  "Hard Topic",
  "Schedule Clash",
  "Low Energy",
] as const;

const STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
  { value: "PENDING", label: "Pending" },
  { value: "PARTIAL", label: "Partial" },
  { value: "COMPLETED", label: "Done" },
];

interface TaskCardProps {
  task: StudyTask;
  onStatusChange: (task: StudyTask, status: TaskStatus) => void;
  onPartialUpdate: (taskId: string, actualHours: number, slipReason?: string | null) => void;
}

export function TaskCard({ task, onStatusChange, onPartialUpdate }: TaskCardProps) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Pill tone="indigo">{TASK_CATEGORY_LABELS[task.category]}</Pill>
            {task.subjectName && task.chapterTitle && (
              <Pill>
                {task.subjectName} · {task.chapterTitle}
              </Pill>
            )}
          </div>
          <h3
            className={cn(
              "font-bold",
              task.status === "COMPLETED" && "text-slate-400 line-through",
            )}
          >
            {task.title}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Planned {task.plannedHours}h · Actual {task.actualHours || "—"}h
          </p>
        </div>

        <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
          {STATUS_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => onStatusChange(task, value)}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-bold transition",
                task.status === value &&
                  (value === "COMPLETED"
                    ? "bg-emerald-500 text-white"
                    : value === "PARTIAL"
                      ? "bg-amber-400 text-white"
                      : "bg-white text-rose-600 shadow-sm"),
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {task.status === "PARTIAL" && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="text-xs font-semibold text-slate-500">Actual hours</span>
          <input
            type="number"
            step="0.5"
            min="0"
            value={task.actualHours}
            onChange={(e) => onPartialUpdate(task.id, Number(e.target.value), task.slipReason)}
            className="h-8 w-20 rounded-lg border border-slate-200 px-2 text-sm"
          />
          {SLIP_REASONS.map((reason) => (
            <button
              key={reason}
              type="button"
              onClick={() => onPartialUpdate(task.id, task.actualHours, reason)}
              className={cn(
                "rounded-full border px-2.5 py-1.5 text-xs font-medium",
                task.slipReason === reason
                  ? "border-amber-400 bg-amber-50 text-amber-700"
                  : "border-slate-200 text-slate-500",
              )}
            >
              {reason}
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}
