import "dotenv/config";
import { z } from "zod";

const DEV_JWT_FALLBACK = "dev-only-jwt-secret-change-in-production";
const DEV_DB_FALLBACK = "postgresql://postgres:postgres@localhost:5432/postgres";

const envSchema = z
  .object({
    PORT: z.coerce.number().int().positive().default(4000),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    DATABASE_URL: z.string().min(1).default(DEV_DB_FALLBACK),
    DIRECT_URL: z.string().min(1).default(DEV_DB_FALLBACK),
    JWT_SECRET: z.string().min(16).default(DEV_JWT_FALLBACK),
    CORS_ORIGIN: z.string().default("http://localhost:5173"),
    COOKIE_SECURE: z.enum(["auto", "true", "false"]).default("auto"),
    SEED_ADMIN_PIN: z.string().default("1234"),
    SEED_STUDENT_PIN: z.string().default("0000"),
    SEED_ADMIN_NAME: z.string().default("Parent / Admin"),
    SEED_STUDENT_NAME: z.string().default("Student"),
  })
  .superRefine((val, ctx) => {
    if (val.NODE_ENV !== "production") return;

    if (val.JWT_SECRET === DEV_JWT_FALLBACK) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["JWT_SECRET"],
        message: "JWT_SECRET must be set to a strong secret in production",
      });
    }
    if (val.DATABASE_URL === DEV_DB_FALLBACK) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["DATABASE_URL"],
        message: "DATABASE_URL must be configured in production",
      });
    }
    if (val.DIRECT_URL === DEV_DB_FALLBACK) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["DIRECT_URL"],
        message: "DIRECT_URL must be configured in production",
      });
    }
  });

export const env = envSchema.parse(process.env);
