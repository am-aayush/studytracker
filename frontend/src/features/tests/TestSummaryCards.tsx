import type { TestSummary } from "@/types";
import { Card } from "@/components/ui/Card";

interface TestSummaryCardsProps {
  summary: TestSummary;
}

export function TestSummaryCards({ summary }: TestSummaryCardsProps) {
  const cards = [
    { value: `${summary.attendedCount} / ${summary.totalCount}`, label: "Tests attended" },
    { value: `${summary.averagePercentage}%`, label: "Average score" },
    { value: `${summary.bestPercentage}%`, label: "Best score" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map(({ value, label }) => (
        <Card key={label} className="p-5">
          <p className="text-2xl font-black">{value}</p>
          <p className="mt-1 text-sm text-slate-500">{label}</p>
        </Card>
      ))}
    </div>
  );
}
