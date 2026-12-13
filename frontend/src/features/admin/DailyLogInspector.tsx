import { X } from "lucide-react";
import type { DailyPlan } from "@/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { TASK_CATEGORY_LABELS } from "@/features/planner/TaskCard";
import { cn } from "@/utils/cn";
import { formatLongWeekdayMonthDay } from "@/utils/date";

interface DailyLogInspectorProps {
  days: Array<{ date: string; weekdayShort: string; dayNumber: number }>;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  planByDate: Record<string, DailyPlan>;
}

export function DailyLogInspector({
  days,
  selectedDate,
  onSelectDate,
  planByDate,
}: DailyLogInspectorProps) {
  const activePlan = planByDate[selectedDate];
  const tasks = activePlan?.tasks ?? [];

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => {
            const plan = planByDate[d.date];
            const hasTasks = (plan?.tasks.length ?? 0) > 0;
            const hasNote = Boolean(plan?.dailyNote);
            const isSelected = selectedDate === d.date;

            return (
              <button
                key={d.date}
                type="button"
                onClick={() => onSelectDate(d.date)}
                className={cn(
                  "rounded-xl py-3 text-center transition",
                  isSelected ? "bg-indigo-600 text-white" : "hover:bg-slate-50",
                )}
              >
                <p className="text-[10px] font-bold uppercase opacity-60">{d.weekdayShort}</p>
                <p className="mt-1 font-bold">{d.dayNumber}</p>
                <span
                  className={cn(
                    "mx-auto mt-2 block h-1.5 w-1.5 rounded-full",
                    !hasTasks
                      ? "bg-rose-500"
                      : !hasNote
                        ? "bg-amber-400"
                        : isSelected
                          ? "bg-white"
                          : "bg-emerald-500",
                  )}
                />
              </button>
            );
          })}
        </div>
      </Card>

      {tasks.length === 0 ? (
        <Card className="py-16 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-rose-50 text-rose-500">
            <X size={22} />
          </div>
          <h2 className="mt-4 font-bold">No log recorded</h2>
          <p className="mt-1 text-sm text-slate-500">
            The student didn’t log tasks on {formatLongWeekdayMonthDay(selectedDate)}.
          </p>
        </Card>
      ) : (
        <>
          <div>
            <h2 className="text-lg font-bold">{formatLongWeekdayMonthDay(selectedDate)}</h2>
            <p className="text-sm text-slate-500">Read-only daily activity</p>
          </div>
          <Card className="overflow-hidden">
            {tasks.map((t, i) => (
              <div
                key={t.id}
                className={cn(
                  "grid gap-3 p-5 lg:grid-cols-[1fr_auto_auto] lg:items-center",
                  i > 0 && "border-t border-slate-100",
                )}
              >
                <div>
                  <div className="mb-1.5 flex flex-wrap gap-2">
                    <Pill tone="indigo">{TASK_CATEGORY_LABELS[t.category]}</Pill>
                    {t.subjectName && t.chapterTitle && (
                      <Pill>
                        {t.subjectName} · {t.chapterTitle}
                      </Pill>
                    )}
                  </div>
                  <b>{t.title}</b>
                  {t.slipReason && (
                    <p className="mt-1 text-xs text-amber-600">Slip reason: {t.slipReason}</p>
                  )}
                </div>
                <span className="text-sm text-slate-500">
                  {t.plannedHours}h planned · {t.actualHours}h actual
                </span>
                <Pill
                  tone={
                    t.status === "COMPLETED"
                      ? "emerald"
                      : t.status === "PARTIAL"
                        ? "amber"
                        : "rose"
                  }
                >
                  {t.status === "COMPLETED"
                    ? "Done"
                    : t.status === "PARTIAL"
                      ? "Partial"
                      : "Pending"}
                </Pill>
              </div>
            ))}
          </Card>
          <Card className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              End-of-day reflection
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              {activePlan?.dailyNote || "No end-of-day reflection was recorded for this date."}
            </p>
          </Card>
        </>
      )}
    </div>
  );
}
