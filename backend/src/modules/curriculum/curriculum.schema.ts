import { z } from "zod";

export const createChapterSchema = z.object({
  subjectName: z.enum(["Physics", "Chemistry", "Mathematics"]),
  title: z.string().trim().min(1, "Chapter title is required").max(160),
});

export const startChapterSchema = z.object({
  totalLectures: z.number().int().min(1).max(200),
});

export const updateProgressSchema = z.object({
  totalLectures: z.number().int().min(1).max(200).optional(),
  completedLectures: z.number().int().min(0).max(200).optional(),
});

export const closeChapterSchema = z.object({
  recordedLectureCount: z.number().int().min(1).max(200),
});

export type CreateChapterInput = z.infer<typeof createChapterSchema>;
export type StartChapterInput = z.infer<typeof startChapterSchema>;
export type UpdateProgressInput = z.infer<typeof updateProgressSchema>;
export type CloseChapterInput = z.infer<typeof closeChapterSchema>;
