import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/response.js";
import type { AnalyticsRangeQuery } from "./analytics.schema.js";
import { analyticsService } from "./analytics.service.js";

export const analyticsController = {
  async student(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { range } = req.query as unknown as AnalyticsRangeQuery;
      const data = await analyticsService.getStudentAnalytics(range);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async admin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { range } = req.query as unknown as AnalyticsRangeQuery;
      const data = await analyticsService.getAdminAnalytics(range);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },
};
