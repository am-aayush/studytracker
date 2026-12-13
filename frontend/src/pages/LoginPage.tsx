import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import type { Role } from "@/types";
import { getDefaultRouteForRole, useAuthStore } from "@/store/authStore";
import { PinPad } from "@/components/auth/PinPad";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

export function LoginPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const error = useAuthStore((s) => s.error);
  const isLoading = useAuthStore((s) => s.isLoading);
  const login = useAuthStore((s) => s.login);
  const clearError = useAuthStore((s) => s.clearError);

  const [role, setRole] = useState<Role>("STUDENT");
  const [pin, setPin] = useState("");

  useEffect(() => {
    if (user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async () => {
    const ok = await login({ role, pin });
    if (ok) {
      toast.success(`Signed in as ${role === "STUDENT" ? "Student" : "Admin"}`);
      navigate(getDefaultRouteForRole(role), { replace: true });
    } else {
      toast.error("Invalid PIN for this role");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">StudyTracker</h1>
          <p className="mt-1 text-sm text-slate-500">JEE Class 11 Tracker</p>
        </div>
        <Card className="p-6 shadow-sm sm:p-8">
          <div className="mb-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            {(["STUDENT", "ADMIN"] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRole(r);
                  setPin("");
                  clearError();
                }}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                  role === r ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500",
                )}
              >
                {r === "STUDENT" ? "Student" : "Admin / Parent"}
              </button>
            ))}
          </div>
          <div className="text-center">
            <h2 className="font-bold text-slate-900">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">Enter your 4-digit PIN to continue</p>
            <PinPad
              value={pin}
              onChange={(nextPin) => {
                setPin(nextPin);
                clearError();
              }}
              onSubmit={() => void handleSubmit()}
            />
            {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
            <Button
              onClick={() => void handleSubmit()}
              disabled={isLoading || pin.length < 4}
              className="w-full"
            >
              Sign In
            </Button>
          </div>
        </Card>
      </div>
    </main>
  );
}
