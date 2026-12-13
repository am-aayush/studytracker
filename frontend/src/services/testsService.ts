import type { CreateTestPayload, TestRecord, TestSummary } from "@/types";
import { apiRequest } from "@/services/apiClient";

export const testsService = {
  async getTests(): Promise<TestSummary> {
    return apiRequest<TestSummary>("/tests");
  },

  async createTest(payload: CreateTestPayload): Promise<TestRecord> {
    return apiRequest<TestRecord>("/tests", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deleteTest(id: string): Promise<void> {
    await apiRequest<{ deleted: boolean }>(`/tests/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
