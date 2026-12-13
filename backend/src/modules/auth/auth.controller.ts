import type { NextFunction, Request, Response } from "express";
import { env } from "../../config/env.js";
import { AUTH_COOKIE_NAME, type AuthRequest } from "../../middleware/authMiddleware.js";
import { sendSuccess } from "../../utils/response.js";
import type {
  LoginInput,
  UpdateStudentPinInput,
  UpdateStudentProfileInput,
} from "./auth.schema.js";
import { authService } from "./auth.service.js";

function isSecureCookie(req: Request): boolean {
  if (env.COOKIE_SECURE === "true") return true;
  if (env.COOKIE_SECURE === "false") return false;
  return req.secure || req.headers["x-forwarded-proto"] === "https";
}

export const authController = {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { role, pin } = req.body as LoginInput;
      const result = await authService.login(role, pin);

      res.cookie(AUTH_COOKIE_NAME, result.token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isSecureCookie(req),
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      sendSuccess(res, result.user);
    } catch (err) {
      next(err);
    }
  },

  async me(req: AuthRequest, res: Response): Promise<void> {
    sendSuccess(res, {
      role: req.user!.role,
      name: req.user!.name,
    });
  },

  async logout(req: Request, res: Response): Promise<void> {
    res.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookie(req),
    });
    sendSuccess(res, { loggedOut: true });
  },

  async updateStudentPin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { pin } = req.body as UpdateStudentPinInput;
      await authService.updateStudentPin(pin);
      sendSuccess(res, { updated: true });
    } catch (err) {
      next(err);
    }
  },

  async getStudentProfile(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await authService.getStudentProfile();
      sendSuccess(res, profile);
    } catch (err) {
      next(err);
    }
  },

  async updateStudentProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name } = req.body as UpdateStudentProfileInput;
      const profile = await authService.updateStudentProfile(name);
      sendSuccess(res, profile);
    } catch (err) {
      next(err);
    }
  },
};
