import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/authMiddleware.js";
import { validateQuery } from "../../middleware/validate.js";
import { analyticsController } from "./analytics.controller.js";
import { analyticsRangeQuerySchema } from "./analytics.schema.js";

export const analyticsRouter = Router();

analyticsRouter.use(requireAuth);

analyticsRouter.get(
  "/student",
  validateQuery(analyticsRangeQuerySchema),
  analyticsController.student,
);
analyticsRouter.get(
  "/admin",
  requireRole("ADMIN"),
  validateQuery(analyticsRangeQuerySchema),
  analyticsController.admin,
);
