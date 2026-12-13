import { z } from "zod";

export const analyticsRangeQuerySchema = z.object({
  range: z.enum(["7d", "30d"]).default("7d"),
});

export type AnalyticsRangeQuery = z.infer<typeof analyticsRangeQuerySchema>;
