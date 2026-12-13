import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth, requireRole } from "../../middleware/authMiddleware.js";
import { validateBody } from "../../middleware/validate.js";
import { authController } from "./auth.controller.js";
import {
  loginSchema,
  updateStudentPinSchema,
  updateStudentProfileSchema,
} from "./auth.schema.js";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many login attempts. Please try again in 15 minutes.",
      details: [],
    },
  },
});

export const authRouter = Router();

authRouter.post("/login", loginLimiter, validateBody(loginSchema), authController.login);
authRouter.get("/me", requireAuth, authController.me);
authRouter.post("/logout", requireAuth, authController.logout);
authRouter.put(
  "/student-pin",
  requireAuth,
  requireRole("ADMIN"),
  validateBody(updateStudentPinSchema),
  authController.updateStudentPin,
);
authRouter.get(
  "/student-profile",
  requireAuth,
  requireRole("ADMIN"),
  authController.getStudentProfile,
);
authRouter.put(
  "/student-profile",
  requireAuth,
  requireRole("ADMIN"),
  validateBody(updateStudentProfileSchema),
  authController.updateStudentProfile,
);
