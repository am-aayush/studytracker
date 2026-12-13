import { Router } from "express";
import { requireAuth } from "../../middleware/authMiddleware.js";
import { validateBody } from "../../middleware/validate.js";
import { testsController } from "./tests.controller.js";
import { createTestSchema, updateTestSchema } from "./tests.schema.js";

export const testsRouter = Router();

testsRouter.use(requireAuth);

testsRouter.get("/", testsController.list);
testsRouter.post("/", validateBody(createTestSchema), testsController.create);
testsRouter.patch("/:id", validateBody(updateTestSchema), testsController.update);
testsRouter.delete("/:id", testsController.remove);
