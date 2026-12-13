import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/authMiddleware.js";
import { validateBody } from "../../middleware/validate.js";
import { curriculumController } from "./curriculum.controller.js";
import {
  closeChapterSchema,
  createChapterSchema,
  startChapterSchema,
  updateProgressSchema,
} from "./curriculum.schema.js";

export const curriculumRouter = Router();

curriculumRouter.use(requireAuth);

curriculumRouter.get("/", curriculumController.list);
curriculumRouter.post(
  "/chapters",
  requireRole("ADMIN"),
  validateBody(createChapterSchema),
  curriculumController.createChapter,
);
curriculumRouter.patch(
  "/chapters/:id/start",
  validateBody(startChapterSchema),
  curriculumController.startChapter,
);
curriculumRouter.patch(
  "/chapters/:id/progress",
  validateBody(updateProgressSchema),
  curriculumController.updateProgress,
);
curriculumRouter.patch(
  "/chapters/:id/close",
  validateBody(closeChapterSchema),
  curriculumController.closeChapter,
);
curriculumRouter.patch("/chapters/:id/reopen", curriculumController.reopenChapter);
