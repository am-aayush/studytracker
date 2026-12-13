import { useRef } from "react";

interface PinPadProps {
  value: string;
  onChange: (nextPin: string) => void;
  onSubmit: () => void;
}

export function PinPad({ value, onChange, onSubmit }: PinPadProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const handleDigitChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) {
      const chars = value.split("");
      chars[index] = "";
      onChange(chars.join(""));
      return;
    }

    // Handle multi-digit paste or fast input
    if (digits.length > 1) {
      const next = digits.slice(0, 4);
      onChange(next);
      const focusIdx = Math.min(3, next.length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const chars = [value[0] || "", value[1] || "", value[2] || "", value[3] || ""];
    chars[index] = digits;
    const nextPin = chars.join("").slice(0, 4);
    onChange(nextPin);

    if (index < 3) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (value[index]) {
        const chars = [value[0] || "", value[1] || "", value[2] || "", value[3] || ""];
        chars[index] = "";
        onChange(chars.join("").replace(/\s+$/, ""));
      } else if (index > 0) {
        const chars = [value[0] || "", value[1] || "", value[2] || "", value[3] || ""];
        chars[index - 1] = "";
        onChange(chars.join(""));
        inputsRef.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 3) {
      inputsRef.current[index + 1]?.focus();
    } else if (e.key === "Enter" && value.replace(/\s/g, "").length === 4) {
      onSubmit();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    const focusIdx = Math.min(3, pasted.length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className="my-6 flex justify-center gap-3">
      {[0, 1, 2, 3].map((i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          aria-label={`PIN digit ${i + 1}`}
          value={value[i] || ""}
          onChange={(e) => handleDigitChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete="one-time-code"
          type="password"
          maxLength={4}
          className="h-14 w-12 rounded-xl border border-slate-200 text-center text-xl font-bold text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      ))}
    </div>
  );
}
