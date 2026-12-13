import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/response.js";
import type { JwtPayload } from "../../middleware/authMiddleware.js";

export const authService = {
  async login(role: Role, pin: string): Promise<{ token: string; user: { role: Role; name: string } }> {
    const account = await prisma.account.findUnique({ where: { role } });
    if (!account) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Account not configured for this role");
    }

    const valid = await bcrypt.compare(pin, account.pinHash);
    if (!valid) {
      throw new AppError(401, "INVALID_CREDENTIALS", "That PIN doesn’t match this role.");
    }

    const payload: JwtPayload = {
      accountId: account.id,
      role: account.role,
      name: account.name,
    };

    const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: "7d" });

    return {
      token,
      user: {
        role: account.role,
        name: account.name,
      },
    };
  },

  async updateStudentPin(pin: string): Promise<void> {
    const pinHash = await bcrypt.hash(pin, 10);
    await prisma.account.upsert({
      where: { role: "STUDENT" },
      update: { pinHash },
      create: {
        role: "STUDENT",
        name: env.SEED_STUDENT_NAME,
        pinHash,
      },
    });
  },

  async getStudentProfile(): Promise<{ name: string }> {
    const account = await prisma.account.findUnique({
      where: { role: "STUDENT" },
      select: { name: true },
    });
    return { name: account?.name ?? env.SEED_STUDENT_NAME };
  },

  async updateStudentProfile(name: string): Promise<{ name: string }> {
    const existing = await prisma.account.findUnique({ where: { role: "STUDENT" } });
    if (!existing) {
      const pinHash = await bcrypt.hash(env.SEED_STUDENT_PIN, 10);
      const created = await prisma.account.create({
        data: { role: "STUDENT", name, pinHash },
      });
      return { name: created.name };
    }
    const updated = await prisma.account.update({
      where: { role: "STUDENT" },
      data: { name },
    });
    return { name: updated.name };
  },
};
