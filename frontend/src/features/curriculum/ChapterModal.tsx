import { useState } from "react";
import type { Chapter } from "@/types";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

interface ChapterModalProps {
  chapter: Chapter;
  mode: "start" | "close";
  onClose: () => void;
  onSave: (count: number) => Promise<void>;
}

export function ChapterModal({ chapter, mode, onClose, onSave }: ChapterModalProps) {
  const initialCount =
    mode === "close"
      ? chapter.completedLectures || chapter.totalLectures || 1
      : chapter.totalLectures || 12;
  const [count, setCount] = useState(initialCount);

  return (
    <Modal
      title={mode === "start" ? `Start ${chapter.title}` : "Close chapter"}
      onClose={onClose}
    >
      <div className="space-y-5">
        <p className="text-sm leading-6 text-slate-500">
          {mode === "start"
            ? "Set the current total lectures for this chapter. You can edit this later."
            : "Confirm the final recorded lecture count before closing this chapter."}
        </p>
        <Field label={mode === "start" ? "Total lectures" : "Recorded lecture count"}>
          <input
            className={inputClass}
            type="number"
            min={1}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </Field>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => void onSave(count)}>
            {mode === "start" ? "Start chapter" : "Confirm & close"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
