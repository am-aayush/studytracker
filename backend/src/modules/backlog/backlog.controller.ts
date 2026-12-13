import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/response.js";
import type { CreateBacklogInput, UpdateBacklogInput } from "./backlog.schema.js";
import { backlogService } from "./backlog.service.js";

export const backlogController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await backlogService.listBacklog();
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await backlogService.createBacklog(req.body as CreateBacklogInput);
      sendSuccess(res, data, 201);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await backlogService.updateBacklog(
        String(req.params.id),
        req.body as UpdateBacklogInput,
      );
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await backlogService.deleteBacklog(String(req.params.id));
      sendSuccess(res, { deleted: true });
    } catch (err) {
      next(err);
    }
  },
};
