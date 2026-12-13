import type { TestRecord } from "@/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/utils/cn";
import { formatShortDate } from "@/utils/date";

interface TestListProps {
  records: TestRecord[];
}

export function TestList({ records }: TestListProps) {
  return (
    <Card className="overflow-hidden">
      {records.map((t, i) => {
        const pct =
          t.attended && t.marksObtained !== null && t.totalMarks > 0
            ? Math.round((t.marksObtained / t.totalMarks) * 100)
            : null;
        return (
          <div
            key={t.id}
            className={cn(
              "grid gap-3 p-5 md:grid-cols-[120px_1fr_auto_auto] md:items-center",
              i > 0 && "border-t border-slate-100",
            )}
          >
            <span className="text-sm text-slate-500">{formatShortDate(t.testDate)}</span>
            <div>
              <h3 className="font-bold">{t.name}</h3>
              {t.notes && <p className="mt-1 text-xs text-slate-500">{t.notes}</p>}
            </div>
            <Pill tone={t.attended ? "emerald" : "rose"}>
              {t.attended ? "Attended" : "Absent"}
            </Pill>
            <div className="text-right">
              <b>{t.attended ? `${t.marksObtained ?? 0} / ${t.totalMarks}` : "—"}</b>
              {pct !== null && <p className="text-xs font-semibold text-indigo-600">{pct}%</p>}
            </div>
          </div>
        );
      })}
    </Card>
  );
}
