import { Outlet } from "react-router-dom";
import { BarChart3, BookOpen, ClipboardCheck, Clock3, ListChecks } from "lucide-react";
import { AppShell, type NavItem } from "@/layouts/AppShell";

const STUDENT_NAV: readonly NavItem[] = [
  { to: "/student/today", label: "Today", icon: ListChecks },
  { to: "/student/backlog", label: "Backlog", icon: Clock3 },
  { to: "/student/chapters", label: "Chapters", icon: BookOpen },
  { to: "/student/tests", label: "Tests", icon: ClipboardCheck },
  { to: "/student/analytics", label: "Analytics", icon: BarChart3 },
];

export function StudentLayout() {
  return (
    <AppShell role="STUDENT" navItems={STUDENT_NAV}>
      <Outlet />
    </AppShell>
  );
}
