import { useState } from "react";
import type { CreateTestPayload } from "@/types";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/utils/cn";
import { getTodayDateString } from "@/utils/date";

interface AddTestModalProps {
  onClose: () => void;
  onAdd: (payload: CreateTestPayload) => Promise<void>;
}

export function AddTestModal({ onClose, onAdd }: AddTestModalProps) {
  const [attended, setAttended] = useState(true);
  const [name, setName] = useState("");
  const [testDate, setTestDate] = useState(getTodayDateString());
  const [marksObtained, setMarksObtained] = useState(0);
  const [totalMarks, setTotalMarks] = useState(300);
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAdd({
      name,
      testDate,
      attended,
      marksObtained: attended ? marksObtained : null,
      totalMarks,
      notes: notes.trim() || null,
    });
    onClose();
  };

  return (
    <Modal title="Log assessment" onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
        <Field label="Test name">
          <input
            required
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Arjuna JEE Minor Test 06"
          />
        </Field>
        <Field label="Test date">
          <input
            className={inputClass}
            type="date"
            value={testDate}
            onChange={(e) => setTestDate(e.target.value)}
          />
        </Field>
        <Field label="Attended?">
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setAttended(true)}
              className={cn(
                "rounded-lg py-2 text-sm font-bold",
                attended && "bg-white text-indigo-600 shadow-sm",
              )}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setAttended(false)}
              className={cn(
                "rounded-lg py-2 text-sm font-bold",
                !attended && "bg-white text-rose-600 shadow-sm",
              )}
            >
              No
            </button>
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Marks obtained">
            <input
              disabled={!attended}
              className={inputClass}
              type="number"
              value={marksObtained}
              onChange={(e) => setMarksObtained(Number(e.target.value))}
            />
          </Field>
          <Field label="Total marks">
            <input
              disabled={!attended}
              className={inputClass}
              type="number"
              value={totalMarks}
              onChange={(e) => setTotalMarks(Number(e.target.value))}
            />
          </Field>
        </div>
        <Field label="Short notes">
          <textarea
            className={inputClass + " h-20 py-3"}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save test</Button>
        </div>
      </form>
    </Modal>
  );
}
