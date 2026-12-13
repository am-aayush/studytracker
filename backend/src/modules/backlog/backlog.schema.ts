import { z } from "zod";

export const createBacklogSchema = z.object({
  chapterId: z.string().min(1),
  title: z.string().trim().min(1, "Title is required").max(200),
  pendingLectures: z.number().int().min(1).max(200),
  initialHours: z.number().positive().max(500),
});

export const updateBacklogSchema = z.object({
  remainingHours: z.number().min(0).max(500).optional(),
  pendingLectures: z.number().int().min(0).max(200).optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
});

export type CreateBacklogInput = z.infer<typeof createBacklogSchema>;
export type UpdateBacklogInput = z.infer<typeof updateBacklogSchema>;
