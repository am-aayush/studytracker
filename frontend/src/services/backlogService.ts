import type {
  BacklogItem,
  BacklogSummary,
  CreateBacklogPayload,
  UpdateBacklogPayload,
} from "@/types";
import { apiRequest } from "@/services/apiClient";

export const backlogService = {
  async getBacklog(): Promise<BacklogSummary> {
    return apiRequest<BacklogSummary>("/backlog");
  },

  async addBacklog(payload: CreateBacklogPayload): Promise<BacklogItem> {
    return apiRequest<BacklogItem>("/backlog", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateBacklog(id: string, payload: UpdateBacklogPayload): Promise<BacklogItem> {
    return apiRequest<BacklogItem>(`/backlog/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async deleteBacklog(id: string): Promise<void> {
    await apiRequest<{ deleted: boolean }>(`/backlog/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
