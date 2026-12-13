import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StudentLayout } from "@/layouts/StudentLayout";
import { AdminLayout } from "@/layouts/AdminLayout";
import { LoginPage } from "@/pages/LoginPage";
import { TodayPage } from "@/pages/TodayPage";
import { BacklogPage } from "@/pages/BacklogPage";
import { ChaptersPage } from "@/pages/ChaptersPage";
import { TestsPage } from "@/pages/TestsPage";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { AdminOverviewPage } from "@/pages/AdminOverviewPage";
import { AdminLogsPage } from "@/pages/AdminLogsPage";
import { AdminSettingsPage } from "@/pages/AdminSettingsPage";

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 2600,
          style: {
            background: "#0f172a",
            color: "#ffffff",
            fontSize: "14px",
            fontWeight: 600,
            borderRadius: "12px",
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<RoleGuard allowedRole="STUDENT" />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<Navigate to="today" replace />} />
            <Route path="today" element={<TodayPage />} />
            <Route path="backlog" element={<BacklogPage />} />
            <Route path="chapters" element={<ChaptersPage />} />
            <Route path="tests" element={<TestsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
          </Route>
        </Route>

        <Route element={<RoleGuard allowedRole="ADMIN" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<AdminOverviewPage />} />
            <Route path="logs" element={<AdminLogsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
