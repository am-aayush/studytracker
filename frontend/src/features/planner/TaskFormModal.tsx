import { useState } from "react";
import { Plus } from "lucide-react";
import type {
  BacklogItem,
  CreateTaskPayload,
  SubjectName,
  SubjectWithChapters,
  TaskCategory,
} from "@/types";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { TASK_CATEGORY_LABELS } from "@/features/planner/TaskCard";
import { cn } from "@/utils/cn";

const CATEGORIES: TaskCategory[] = [
  "LIVE_CLASS",
  "BACKLOG_CLASS",
  "DPP_PRACTICE",
  "REVISION",
  "TEST",
  "GENERAL",
];

interface TaskFormModalProps {
  subjects: SubjectWithChapters[];
  backlogItems: BacklogItem[];
  onClose: () => void;
  onAdd: (payload: CreateTaskPayload) => Promise<void>;
}

export function TaskFormModal({ subjects, backlogItems, onClose, onAdd }: TaskFormModalProps) {
  const [category, setCategory] = useState<TaskCategory>("LIVE_CLASS");
  const [subjectName, setSubjectName] = useState<SubjectName>(subjects[0]?.name ?? "Physics");
  const activeSubject = subjects.find((s) => s.name === subjectName) ?? subjects[0];
  const [chapterId, setChapterId] = useState<string>(activeSubject?.chapters[0]?.id ?? "");
  const [backlogItemId, setBacklogItemId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [lectureCount, setLectureCount] = useState(1);
  const [plannedHours, setPlannedHours] = useState("2");
  const [submitting, setSubmitting] = useState(false);

  const isLinked = category !== "TEST" && category !== "GENERAL";
  const pendingBacklogs = backlogItems.filter((b) => b.status !== "COMPLETED");

  const handleSubjectChange = (nextSubject: SubjectName) => {
    setSubjectName(nextSubject);
    const found = subjects.find((s) => s.name === nextSubject);
    setChapterId(found?.chapters[0]?.id ?? "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const selectedChapter = activeSubject?.chapters.find((c) => c.id === chapterId);
      const selectedBacklog = pendingBacklogs.find((b) => b.id === backlogItemId);
      const computedTitle =
        title.trim() ||
        selectedBacklog?.title ||
        `${selectedChapter?.title ?? subjectName} — ${
          category === "LIVE_CLASS" ? "Lecture" : TASK_CATEGORY_LABELS[category]
        }`;

      await onAdd({
        title: computedTitle,
        category,
        chapterId: isLinked ? chapterId || null : null,
        backlogItemId: category === "BACKLOG_CLASS" ? backlogItemId || null : null,
        lectureCount: category === "LIVE_CLASS" || category === "BACKLOG_CLASS" ? lectureCount : 1,
        plannedHours: Number(plannedHours) || 1,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Add task to today" onClose={onClose}>
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <Field label="Category">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-full border px-3 py-2 text-xs font-semibold",
                  category === c
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-500",
                )}
              >
                {TASK_CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
        </Field>

        {isLinked && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Subject">
              <select
                className={inputClass}
                value={subjectName}
                onChange={(e) => handleSubjectChange(e.target.value as SubjectName)}
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Chapter">
              <select
                className={inputClass}
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
              >
                {(activeSubject?.chapters ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}

        {category === "BACKLOG_CLASS" && (
          <Field label="Pending backlog item">
            <select
              className={inputClass}
              value={backlogItemId}
              onChange={(e) => {
                const id = e.target.value;
                setBacklogItemId(id);
                const found = pendingBacklogs.find((b) => b.id === id);
                if (found) {
                  setTitle(found.title);
                  setSubjectName(found.subjectName);
                  setChapterId(found.chapterId);
                }
              }}
            >
              <option value="">Choose an item</option>
              {pendingBacklogs.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.remainingHours}h)
                </option>
              ))}
            </select>
          </Field>
        )}

        {category !== "LIVE_CLASS" && category !== "BACKLOG_CLASS" && (
          <Field label="Task title">
            <input
              required
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What will you work on?"
            />
          </Field>
        )}

        <div className="grid grid-cols-2 gap-4">
          {category === "LIVE_CLASS" && (
            <Field label="Lecture count">
              <input
                className={inputClass}
                type="number"
                min={1}
                value={lectureCount}
                onChange={(e) => setLectureCount(Math.max(1, Number(e.target.value)))}
              />
            </Field>
          )}
          <Field label="Planned hours">
            <input
              className={inputClass}
              value={plannedHours}
              onChange={(e) => setPlannedHours(e.target.value)}
              type="number"
              min="0.5"
              step="0.5"
            />
          </Field>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            <Plus size={17} />
            Add task
          </Button>
        </div>
      </form>
    </Modal>
  );
}
