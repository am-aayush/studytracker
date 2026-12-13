import type { Chapter, SubjectName, SubjectWithChapters } from "@/types";
import { apiRequest } from "@/services/apiClient";

export const curriculumService = {
  async getCurriculum(): Promise<SubjectWithChapters[]> {
    return apiRequest<SubjectWithChapters[]>("/curriculum");
  },

  async addChapter(subjectName: SubjectName, title: string): Promise<Chapter> {
    return apiRequest<Chapter>("/curriculum/chapters", {
      method: "POST",
      body: JSON.stringify({ subjectName, title }),
    });
  },

  async startChapter(chapterId: string, totalLectures: number): Promise<Chapter> {
    return apiRequest<Chapter>(`/curriculum/chapters/${chapterId}/start`, {
      method: "PATCH",
      body: JSON.stringify({ totalLectures }),
    });
  },

  async updateChapterProgress(
    chapterId: string,
    payload: { totalLectures?: number; completedLectures?: number },
  ): Promise<Chapter> {
    return apiRequest<Chapter>(`/curriculum/chapters/${chapterId}/progress`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async closeChapter(chapterId: string, recordedLectureCount: number): Promise<Chapter> {
    return apiRequest<Chapter>(`/curriculum/chapters/${chapterId}/close`, {
      method: "PATCH",
      body: JSON.stringify({ recordedLectureCount }),
    });
  },

  async reopenChapter(chapterId: string): Promise<Chapter> {
    return apiRequest<Chapter>(`/curriculum/chapters/${chapterId}/reopen`, {
      method: "PATCH",
    });
  },
};
