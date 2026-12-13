import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ReflectionCardProps {
  initialNote: string | null;
  onSave: (note: string) => Promise<void>;
}

export function ReflectionCard({ initialNote, onSave }: ReflectionCardProps) {
  const [note, setNote] = useState(initialNote ?? "");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNote(initialNote ?? "");
    setSaved(false);
  }, [initialNote]);

  const handleSave = async () => {
    await onSave(note);
    setSaved(true);
  };

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-bold">End-of-day reflection</h2>
      <p className="mt-1 text-sm text-slate-500">
        A short note helps you spot patterns, not judge the day.
      </p>
      <textarea
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setSaved(false);
        }}
        className="mt-4 min-h-24 w-full resize-none rounded-xl border border-slate-200 p-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        placeholder="What went well today or what slowed you down?"
      />
      <div className="mt-3 flex items-center justify-end gap-3">
        {saved && <span className="text-sm font-semibold text-emerald-600">Saved</span>}
        <Button onClick={() => void handleSave()}>Save reflection</Button>
      </div>
    </Card>
  );
}
