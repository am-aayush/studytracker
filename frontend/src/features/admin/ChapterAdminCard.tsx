import { useState } from "react";
import { Plus } from "lucide-react";
import type { SubjectName, SubjectWithChapters } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { inputClass } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";

interface ChapterAdminCardProps {
  subjects: SubjectWithChapters[];
  onAddChapter: (subjectName: SubjectName, title: string) => Promise<void>;
}

export function ChapterAdminCard({ subjects, onAddChapter }: ChapterAdminCardProps) {
  const [subjectName, setSubjectName] = useState<SubjectName>(subjects[0]?.name ?? "Physics");
  const [title, setTitle] = useState("");

  const closedChapters = subjects.flatMap((s) =>
    s.chapters.filter((c) => c.status === "COMPLETED"),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onAddChapter(subjectName, title.trim());
    setTitle("");
  };

  return (
    <Card className="p-6">
      <div>
        <h2 className="font-bold">Manage Seeded Chapters</h2>
        <p className="mt-1 text-sm text-slate-500">
          Keep the curriculum aligned with the PW Arjuna schedule.
        </p>
      </div>
      <form
        className="mt-6 grid gap-3 sm:grid-cols-[150px_1fr_auto]"
        onSubmit={(e) => void handleSubmit(e)}
      >
        <select
          className={inputClass}
          value={subjectName}
          onChange={(e) => setSubjectName(e.target.value as SubjectName)}
        >
          {subjects.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          className={inputClass}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New chapter name"
        />
        <Button type="submit">
          <Plus size={17} />
          Add Chapter
        </Button>
      </form>
      <div className="mt-7 border-t border-slate-100 pt-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Closed chapters
        </p>
        {closedChapters.length === 0 ? (
          <p className="text-sm text-slate-500">No chapters closed yet.</p>
        ) : (
          closedChapters.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0"
            >
              <div>
                <b className="text-sm">{c.title}</b>
                <p className="text-xs text-slate-400">{c.subjectName}</p>
              </div>
              <Pill tone="emerald">{c.recordedLectureCount ?? c.completedLectures} lectures</Pill>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
