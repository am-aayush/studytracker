import type { CreateTaskPayload, DailyPlan, StudyTask, UpdateTaskPayload } from "@/types";
import { apiRequest } from "@/services/apiClient";

export const plannerService = {
  async getDailyPlan(date: string): Promise<DailyPlan> {
    return apiRequest<DailyPlan>(`/planner?date=${encodeURIComponent(date)}`);
  },

  async getHistory(from: string, to: string): Promise<DailyPlan[]> {
    return apiRequest<DailyPlan[]>(
      `/planner/history?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
    );
  },

  async saveDailyNote(date: string, dailyNote: string): Promise<DailyPlan> {
    return apiRequest<DailyPlan>(`/planner/${encodeURIComponent(date)}/note`, {
      method: "PATCH",
      body: JSON.stringify({ dailyNote }),
    });
  },

  async createTask(date: string, payload: CreateTaskPayload): Promise<StudyTask> {
    return apiRequest<StudyTask>(`/planner/${encodeURIComponent(date)}/tasks`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateTask(taskId: string, payload: UpdateTaskPayload): Promise<StudyTask> {
    return apiRequest<StudyTask>(`/planner/tasks/${encodeURIComponent(taskId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async deleteTask(taskId: string): Promise<void> {
    await apiRequest<{ deleted: boolean }>(`/planner/tasks/${encodeURIComponent(taskId)}`, {
      method: "DELETE",
    });
  },
};
