import { z } from "zod";

export const loginSchema = z.object({
  role: z.enum(["ADMIN", "STUDENT"]),
  pin: z.string().regex(/^\d{4}$/, "PIN must be exactly 4 digits"),
});

export const updateStudentPinSchema = z.object({
  pin: z.string().regex(/^\d{4}$/, "PIN must be exactly 4 digits"),
});

export const updateStudentProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateStudentPinInput = z.infer<typeof updateStudentPinSchema>;
export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>;
