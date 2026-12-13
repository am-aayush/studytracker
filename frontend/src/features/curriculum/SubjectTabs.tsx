import type { SubjectName } from "@/types";
import { cn } from "@/utils/cn";

interface SubjectTabsProps {
  subjects: SubjectName[];
  selected: SubjectName;
  onSelect: (subject: SubjectName) => void;
}

export function SubjectTabs({ subjects, selected, onSelect }: SubjectTabsProps) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
      {subjects.map((subject) => (
        <button
          key={subject}
          type="button"
          onClick={() => onSelect(subject)}
          className={cn(
            "min-w-max flex-1 rounded-lg px-4 py-2.5 text-sm font-bold",
            selected === subject ? "bg-indigo-600 text-white" : "text-slate-500",
          )}
        >
          {subject}
        </button>
      ))}
    </div>
  );
}
