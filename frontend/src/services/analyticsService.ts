import type { AdminAnalytics, AnalyticsRange, StudentAnalytics } from "@/types";
import { apiRequest } from "@/services/apiClient";

export const analyticsService = {
  async getStudentAnalytics(range: AnalyticsRange): Promise<StudentAnalytics> {
    return apiRequest<StudentAnalytics>(`/analytics/student?range=${encodeURIComponent(range)}`);
  },

  async getAdminAnalytics(range: AnalyticsRange): Promise<AdminAnalytics> {
    return apiRequest<AdminAnalytics>(`/analytics/admin?range=${encodeURIComponent(range)}`);
  },
};
