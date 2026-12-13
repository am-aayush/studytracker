import { BookOpen, Check, Loader2, RotateCcw } from "lucide-react";
import type { Chapter, ChapterStatus } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";

const STATUS_LABEL: Record<ChapterStatus, string> = {
  NOT_STARTED: "Not Started",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};

interface ChapterCardProps {
  chapter: Chapter;
  isUpdating?: boolean;
  onStart: (chapter: Chapter) => void;
  onIncrement: (chapter: Chapter) => void;
  onClose: (chapter: Chapter) => void;
  onReopen: (chapter: Chapter) => void;
}

export function ChapterCard({
  chapter,
  isUpdating = false,
  onStart,
  onIncrement,
  onClose,
  onReopen,
}: ChapterCardProps) {
  const total = chapter.totalLectures ?? 0;
  const minLectures = chapter.totalLectures ?? 1;
  const canClose = chapter.completedLectures >= minLectures;
  const pct = total > 0 ? Math.min(100, (chapter.completedLectures / total) * 100) : 0;

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
          <BookOpen size={19} />
        </div>
        <Pill
          tone={
            chapter.status === "COMPLETED"
              ? "emerald"
              : chapter.status === "IN_PROGRESS"
                ? "amber"
                : "slate"
          }
        >
          {STATUS_LABEL[chapter.status]}
        </Pill>
      </div>
      <h3 className="mt-4 font-bold">{chapter.title}</h3>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-slate-500">Lecture progress</span>
        <b>
          {chapter.completedLectures} / {total}
        </b>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-5">
        {chapter.status === "NOT_STARTED" && (
          <Button
            variant="secondary"
            className="w-full"
            disabled={isUpdating}
            onClick={() => onStart(chapter)}
          >
            Start Chapter
          </Button>
        )}
        {chapter.status === "IN_PROGRESS" && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button disabled={isUpdating} onClick={() => onIncrement(chapter)}>
                {isUpdating ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  "+1 Lecture"
                )}
              </Button>
              <Button
                variant="secondary"
                disabled={isUpdating || !canClose}
                onClick={() => onClose(chapter)}
              >
                Close Chapter
              </Button>
            </div>
            {!canClose && (
              <p className="text-xs text-slate-400">
                Complete at least {minLectures} lectures to close.
              </p>
            )}
          </div>
        )}
        {chapter.status === "COMPLETED" && (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <Check size={17} />
              Closed at {chapter.recordedLectureCount ?? chapter.completedLectures} lectures
            </div>
            <Button
              variant="secondary"
              disabled={isUpdating}
              onClick={() => onReopen(chapter)}
              className="h-8 px-3 text-xs"
            >
              {isUpdating ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <>
                  <RotateCcw size={13} />
                  Reopen
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
