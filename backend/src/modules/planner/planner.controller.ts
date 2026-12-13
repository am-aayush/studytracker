import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/response.js";
import type {
  CreateTaskInput,
  GetHistoryQuery,
  GetPlannerQuery,
  SaveNoteInput,
  UpdateTaskInput,
} from "./planner.schema.js";
import { plannerService } from "./planner.service.js";

export const plannerController = {
  async getByDate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { date } = req.query as unknown as GetPlannerQuery;
      const data = await plannerService.getOrInitPlan(date);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async getHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { from, to } = req.query as unknown as GetHistoryQuery;
      const data = await plannerService.getHistory(from, to);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async saveNote(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { dailyNote } = req.body as SaveNoteInput;
      const data = await plannerService.saveDailyNote(String(req.params.date), dailyNote);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await plannerService.createTask(
        String(req.params.date),
        req.body as CreateTaskInput,
      );
      sendSuccess(res, data, 201);
    } catch (err) {
      next(err);
    }
  },

  async updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await plannerService.updateTask(
        String(req.params.id),
        req.body as UpdateTaskInput,
      );
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async deleteTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await plannerService.deleteTask(String(req.params.id));
      sendSuccess(res, { deleted: true });
    } catch (err) {
      next(err);
    }
  },
};
