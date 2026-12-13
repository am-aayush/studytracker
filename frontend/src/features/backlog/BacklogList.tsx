import type { BacklogItem, BacklogStatus } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/utils/cn";

const STATUS_LABEL: Record<BacklogStatus, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};

interface BacklogListProps {
  items: BacklogItem[];
  onMarkDone: (id: string) => void;
}

export function BacklogList({ items, onMarkDone }: BacklogListProps) {
  if (items.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-slate-500">
        No backlog items match the selected filters.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      {items.map((item, i) => (
        <div
          key={item.id}
          className={cn(
            "flex flex-col gap-4 p-5 sm:flex-row sm:items-center",
            i > 0 && "border-t border-slate-100",
          )}
        >
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <Pill tone="indigo">{item.subjectName}</Pill>
              <span className="text-xs font-medium text-slate-400">{item.chapterTitle}</span>
            </div>
            <h3 className="font-bold">{item.title}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {item.pendingLectures} lectures · {item.remainingHours} hours remaining
            </p>
          </div>
          <Pill
            tone={
              item.status === "COMPLETED"
                ? "emerald"
                : item.status === "IN_PROGRESS"
                  ? "amber"
                  : "rose"
            }
          >
            {STATUS_LABEL[item.status]}
          </Pill>
          <Button
            variant="secondary"
            disabled={item.status === "COMPLETED"}
            onClick={() => onMarkDone(item.id)}
          >
            {item.status === "COMPLETED" ? "Completed" : "Log Progress / Mark Done"}
          </Button>
        </div>
      ))}
    </Card>
  );
}
