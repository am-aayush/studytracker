import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/authMiddleware.js";
import { validateBody, validateQuery } from "../../middleware/validate.js";
import { plannerController } from "./planner.controller.js";
import {
  createTaskSchema,
  getHistoryQuerySchema,
  getPlannerQuerySchema,
  saveNoteSchema,
  updateTaskSchema,
} from "./planner.schema.js";

export const plannerRouter = Router();

plannerRouter.use(requireAuth);

plannerRouter.get("/", validateQuery(getPlannerQuerySchema), plannerController.getByDate);
plannerRouter.get("/history", validateQuery(getHistoryQuerySchema), plannerController.getHistory);
plannerRouter.patch(
  "/:date/note",
  requireRole("STUDENT"),
  validateBody(saveNoteSchema),
  plannerController.saveNote,
);
plannerRouter.post(
  "/:date/tasks",
  requireRole("STUDENT"),
  validateBody(createTaskSchema),
  plannerController.createTask,
);
plannerRouter.patch(
  "/tasks/:id",
  requireRole("STUDENT"),
  validateBody(updateTaskSchema),
  plannerController.updateTask,
);
plannerRouter.delete("/tasks/:id", requireRole("STUDENT"), plannerController.deleteTask);
