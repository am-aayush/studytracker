import { useState } from "react";
import type { CreateBacklogPayload, SubjectName, SubjectWithChapters } from "@/types";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

interface AddBacklogModalProps {
  subjects: SubjectWithChapters[];
  onClose: () => void;
  onAdd: (payload: CreateBacklogPayload) => Promise<void>;
}

export function AddBacklogModal({ subjects, onClose, onAdd }: AddBacklogModalProps) {
  const [subjectName, setSubjectName] = useState<SubjectName>(subjects[0]?.name ?? "Physics");
  const activeSubject = subjects.find((s) => s.name === subjectName) ?? subjects[0];
  const [chapterId, setChapterId] = useState<string>(activeSubject?.chapters[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [pendingLectures, setPendingLectures] = useState(3);
  const [initialHours, setInitialHours] = useState(6);

  const handleSubjectChange = (nextSubject: SubjectName) => {
    setSubjectName(nextSubject);
    const found = subjects.find((s) => s.name === nextSubject);
    setChapterId(found?.chapters[0]?.id ?? "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterId) return;
    await onAdd({
      chapterId,
      title,
      pendingLectures,
      initialHours,
    });
    onClose();
  };

  return (
    <Modal title="Add backlog item" onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
        <div className="grid grid-cols-2 gap-4">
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
        <Field label="Title">
          <input
            required
            className={inputClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Lectures 5–7: Work Energy Theorem"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Pending lectures">
            <input
              className={inputClass}
              type="number"
              min={1}
              value={pendingLectures}
              onChange={(e) => setPendingLectures(Number(e.target.value))}
            />
          </Field>
          <Field label="Estimated hours">
            <input
              className={inputClass}
              type="number"
              step="0.5"
              min="0.5"
              value={initialHours}
              onChange={(e) => setInitialHours(Number(e.target.value))}
            />
          </Field>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Add backlog</Button>
        </div>
      </form>
    </Modal>
  );
}
