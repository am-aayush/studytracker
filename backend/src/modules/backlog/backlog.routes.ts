import { Router } from "express";
import { requireAuth } from "../../middleware/authMiddleware.js";
import { validateBody } from "../../middleware/validate.js";
import { backlogController } from "./backlog.controller.js";
import { createBacklogSchema, updateBacklogSchema } from "./backlog.schema.js";

export const backlogRouter = Router();

backlogRouter.use(requireAuth);

backlogRouter.get("/", backlogController.list);
backlogRouter.post("/", validateBody(createBacklogSchema), backlogController.create);
backlogRouter.patch("/:id", validateBody(updateBacklogSchema), backlogController.update);
backlogRouter.delete("/:id", backlogController.remove);
