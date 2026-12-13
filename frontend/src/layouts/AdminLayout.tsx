import { Outlet } from "react-router-dom";
import { CalendarDays, LayoutDashboard, Settings } from "lucide-react";
import { AppShell, type NavItem } from "@/layouts/AppShell";

const ADMIN_NAV: readonly NavItem[] = [
  { to: "/admin/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/logs", label: "Daily Logs", icon: CalendarDays },
  { to: "/admin/settings", label: "Curriculum", icon: Settings },
];

export function AdminLayout() {
  return (
    <AppShell role="ADMIN" navItems={ADMIN_NAV}>
      <Outlet />
    </AppShell>
  );
}
