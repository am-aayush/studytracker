import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/response.js";
import type {
  CloseChapterInput,
  CreateChapterInput,
  StartChapterInput,
  UpdateProgressInput,
} from "./curriculum.schema.js";
import { curriculumService } from "./curriculum.service.js";

export const curriculumController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await curriculumService.listCurriculum();
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async createChapter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await curriculumService.createChapter(req.body as CreateChapterInput);
      sendSuccess(res, data, 201);
    } catch (err) {
      next(err);
    }
  },

  async startChapter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await curriculumService.startChapter(
        String(req.params.id),
        req.body as StartChapterInput,
      );
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async updateProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await curriculumService.updateProgress(
        String(req.params.id),
        req.body as UpdateProgressInput,
      );
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async closeChapter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await curriculumService.closeChapter(
        String(req.params.id),
        req.body as CloseChapterInput,
      );
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async reopenChapter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await curriculumService.reopenChapter(String(req.params.id));
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },
};
