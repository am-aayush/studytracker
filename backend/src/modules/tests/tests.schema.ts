import { z } from "zod";

const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");

export const createTestSchema = z.object({
  name: z.string().trim().min(1, "Test name is required").max(160),
  testDate: dateStringSchema,
  attended: z.boolean(),
  marksObtained: z.number().min(0).max(1000).nullable(),
  totalMarks: z.number().positive().max(1000).default(300),
  notes: z.string().max(1000).nullable().optional(),
});

export const updateTestSchema = createTestSchema.partial();

export type CreateTestInput = z.infer<typeof createTestSchema>;
export type UpdateTestInput = z.infer<typeof updateTestSchema>;
