import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/response.js";
import type { CreateTestInput, UpdateTestInput } from "./tests.schema.js";
import { testsService } from "./tests.service.js";

export const testsController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await testsService.listTests();
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await testsService.createTest(req.body as CreateTestInput);
      sendSuccess(res, data, 201);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await testsService.updateTest(String(req.params.id), req.body as UpdateTestInput);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await testsService.deleteTest(String(req.params.id));
      sendSuccess(res, { deleted: true });
    } catch (err) {
      next(err);
    }
  },
};
