import type { ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { LogOut, Menu, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import type { Role } from "@/types";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface AppShellProps {
  role: Role;
  navItems: readonly NavItem[];
  children: ReactNode;
}

export function AppShell({ role, navItems, children }: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  const activeItem = navItems.find((item) => location.pathname.startsWith(item.to)) ?? navItems[0];

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out");
    } catch {
      toast.error("Failed to log out");
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200 bg-white transition-all md:flex md:flex-col",
          collapsed ? "w-20" : "w-64",
        )}
      >
        <div className="flex h-16 items-center border-b border-slate-100 px-5">
          {!collapsed ? (
            <div>
              <div className="text-lg font-extrabold tracking-tight text-slate-950">
                StudyTracker
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                JEE Class 11
              </div>
            </div>
          ) : (
            <div className="mx-auto text-base font-extrabold text-slate-950">ST</div>
          )}
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                )
              }
            >
              <Icon size={19} />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={toggleSidebar}
          className="m-3 flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50"
        >
          <Menu size={18} />
          {!collapsed && "Collapse"}
        </button>
      </aside>

      <div className={cn("transition-all", collapsed ? "md:pl-20" : "md:pl-64")}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {role === "STUDENT" ? "Student workspace" : "Parent portal"}
            </p>
            <h1 className="font-bold">{activeItem?.label}</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 text-right sm:flex">
              <div>
                <p className="text-sm font-semibold">
                  {user?.name ?? (role === "STUDENT" ? "Student" : "Parent / Admin")}
                </p>
                <p className="text-xs text-slate-400">
                  {role === "STUDENT" ? "Class 11 • Arjuna JEE" : "Parent / Admin"}
                </p>
              </div>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600">
                <UserRound size={18} />
              </div>
            </div>
            <Button variant="secondary" onClick={() => void handleLogout()} className="px-3">
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-10">
          {children}
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur md:hidden"
        style={{ gridTemplateColumns: `repeat(${navItems.length},1fr)` }}
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 text-[10px] font-semibold",
                isActive ? "text-indigo-600" : "text-slate-400",
              )
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
