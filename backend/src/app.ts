import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { analyticsRouter } from "./modules/analytics/analytics.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { backlogRouter } from "./modules/backlog/backlog.routes.js";
import { curriculumRouter } from "./modules/curriculum/curriculum.routes.js";
import { plannerRouter } from "./modules/planner/planner.routes.js";
import { testsRouter } from "./modules/tests/tests.routes.js";
import { sendSuccess } from "./utils/response.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    sendSuccess(res, { status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/curriculum", curriculumRouter);
  app.use("/api/planner", plannerRouter);
  app.use("/api/backlog", backlogRouter);
  app.use("/api/tests", testsRouter);
  app.use("/api/analytics", analyticsRouter);

  app.use(errorHandler);

  return app;
}
