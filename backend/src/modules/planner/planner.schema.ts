import { z } from "zod";

const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");

export const getPlannerQuerySchema = z.object({
  date: dateStringSchema,
});

export const getHistoryQuerySchema = z.object({
  from: dateStringSchema,
  to: dateStringSchema,
});

export const saveNoteSchema = z.object({
  dailyNote: z.string().max(2000).nullable().transform((v) => v ?? ""),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(200),
  category: z.enum([
    "LIVE_CLASS",
    "BACKLOG_CLASS",
    "DPP_PRACTICE",
    "REVISION",
    "TEST",
    "GENERAL",
  ]),
  chapterId: z.string().min(1).nullable().optional(),
  backlogItemId: z.string().min(1).nullable().optional(),
  lectureCount: z.number().int().min(1).max(20).optional().default(1),
  plannedHours: z.number().positive().max(24),
});

export const updateTaskSchema = z.object({
  status: z.enum(["PENDING", "PARTIAL", "COMPLETED"]),
  actualHours: z.number().min(0).max(24).optional(),
  slipReason: z.string().max(120).nullable().optional(),
});

export type GetPlannerQuery = z.infer<typeof getPlannerQuerySchema>;
export type GetHistoryQuery = z.infer<typeof getHistoryQuerySchema>;
export type SaveNoteInput = z.infer<typeof saveNoteSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
