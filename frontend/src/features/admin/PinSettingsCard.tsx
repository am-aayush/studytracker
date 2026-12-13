import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, inputClass } from "@/components/ui/Field";

interface PinSettingsCardProps {
  initialStudentName: string;
  onUpdateName: (name: string) => Promise<void>;
  onUpdatePin: (pin: string) => Promise<void>;
}

export function PinSettingsCard({
  initialStudentName,
  onUpdateName,
  onUpdatePin,
}: PinSettingsCardProps) {
  const [name, setName] = useState(initialStudentName);
  const [pin, setPin] = useState("");

  useEffect(() => {
    setName(initialStudentName);
  }, [initialStudentName]);

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onUpdateName(name.trim());
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) return;
    await onUpdatePin(pin);
    setPin("");
  };

  return (
    <Card className="h-fit p-6">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
          <Settings size={19} />
        </div>
        <div>
          <h2 className="font-bold">Student Profile & PIN</h2>
          <p className="text-sm text-slate-500">Manage student name and access PIN</p>
        </div>
      </div>

      <form className="mt-6 space-y-4" onSubmit={(e) => void handleNameSubmit(e)}>
        <Field label="Student name">
          <input
            required
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Student name"
          />
        </Field>
        <Button type="submit" variant="secondary" className="w-full">
          Update student name
        </Button>
      </form>

      <form
        className="mt-6 space-y-4 border-t border-slate-100 pt-6"
        onSubmit={(e) => void handlePinSubmit(e)}
      >
        <Field label="New 4-digit PIN">
          <input
            required
            minLength={4}
            maxLength={4}
            inputMode="numeric"
            className={inputClass}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="••••"
            type="password"
          />
        </Field>
        <Button type="submit" className="w-full">
          Update student PIN
        </Button>
      </form>
    </Card>
  );
}
