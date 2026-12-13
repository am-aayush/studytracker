import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/response.js";
import type { CreateBacklogInput, UpdateBacklogInput } from "./backlog.schema.js";

async function computeTotalPendingHours(tx: Prisma.TransactionClient): Promise<number> {
  const agg = await tx.backlogItem.aggregate({
    where: { status: { not: "COMPLETED" } },
    _sum: { remainingHours: true },
  });
  return Number((agg._sum.remainingHours ?? 0).toFixed(1));
}

function mapBacklogItem(item: {
  id: string;
  chapterId: string;
  title: string;
  pendingLectures: number;
  initialHours: number;
  remainingHours: number;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  createdAt: Date;
  completedAt: Date | null;
  chapter: {
    title: string;
    subject: { name: string; code: string };
  };
}) {
  return {
    id: item.id,
    chapterId: item.chapterId,
    chapterTitle: item.chapter.title,
    subjectName: item.chapter.subject.name,
    subjectCode: item.chapter.subject.code,
    title: item.title,
    pendingLectures: item.pendingLectures,
    initialHours: item.initialHours,
    remainingHours: item.remainingHours,
    status: item.status,
    createdAt: item.createdAt.toISOString(),
    completedAt: item.completedAt?.toISOString() ?? null,
  };
}

export const backlogService = {
  async listBacklog() {
    const items = await prisma.backlogItem.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: {
        chapter: {
          include: { subject: true },
        },
      },
    });

    const active = items.filter((i) => i.status !== "COMPLETED");
    const totalPendingHours = Number(
      active.reduce((sum, i) => sum + i.remainingHours, 0).toFixed(1),
    );

    const bySubject: Record<string, number> = {
      Physics: 0,
      Chemistry: 0,
      Mathematics: 0,
    };

    for (const item of active) {
      const name = item.chapter.subject.name;
      bySubject[name] = Number(((bySubject[name] ?? 0) + item.remainingHours).toFixed(1));
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const logs = await prisma.backlogLog.findMany({
      where: { loggedAt: { gte: sevenDaysAgo } },
      select: { deltaHours: true },
    });
    const weeklyDeltaHours = Number(
      logs.reduce((sum, l) => sum + l.deltaHours, 0).toFixed(1),
    );

    return {
      totalPendingHours,
      weeklyDeltaHours,
      bySubject,
      items: items.map(mapBacklogItem),
    };
  },

  async createBacklog(input: CreateBacklogInput) {
    return prisma.$transaction(async (tx) => {
      const chapter = await tx.chapter.findUnique({ where: { id: input.chapterId } });
      if (!chapter) {
        throw new AppError(404, "NOT_FOUND", "Chapter not found");
      }

      const item = await tx.backlogItem.create({
        data: {
          chapterId: input.chapterId,
          title: input.title,
          pendingLectures: input.pendingLectures,
          initialHours: input.initialHours,
          remainingHours: input.initialHours,
          status: "PENDING",
        },
        include: {
          chapter: { include: { subject: true } },
        },
      });

      const totalAfterChange = await computeTotalPendingHours(tx);
      await tx.backlogLog.create({
        data: {
          backlogItemId: item.id,
          deltaHours: input.initialHours,
          totalAfterChange,
          reason: "Added missed lecture",
        },
      });

      return mapBacklogItem(item);
    });
  },

  async updateBacklog(id: string, input: UpdateBacklogInput) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.backlogItem.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError(404, "NOT_FOUND", "Backlog item not found");
      }

      const nextStatus = input.status ?? existing.status;
      const nextRemaining =
        nextStatus === "COMPLETED"
          ? 0
          : input.remainingHours !== undefined
            ? Math.max(0, input.remainingHours)
            : existing.remainingHours;

      const updated = await tx.backlogItem.update({
        where: { id },
        data: {
          remainingHours: nextRemaining,
          pendingLectures: input.pendingLectures ?? existing.pendingLectures,
          status: nextRemaining <= 0 ? "COMPLETED" : nextStatus,
          completedAt: nextRemaining <= 0 ? new Date() : existing.completedAt,
        },
        include: {
          chapter: { include: { subject: true } },
        },
      });

      const delta = Number((updated.remainingHours - existing.remainingHours).toFixed(1));
      if (delta !== 0) {
        const totalAfterChange = await computeTotalPendingHours(tx);
        await tx.backlogLog.create({
          data: {
            backlogItemId: updated.id,
            deltaHours: delta,
            totalAfterChange,
            reason: delta < 0 ? "Updated backlog progress" : "Adjusted backlog hours",
          },
        });
      }

      return mapBacklogItem(updated);
    });
  },

  async deleteBacklog(id: string) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.backlogItem.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError(404, "NOT_FOUND", "Backlog item not found");
      }

      await tx.backlogItem.delete({ where: { id } });

      if (existing.status !== "COMPLETED" && existing.remainingHours > 0) {
        const totalAfterChange = await computeTotalPendingHours(tx);
        await tx.backlogLog.create({
          data: {
            backlogItemId: null,
            deltaHours: -existing.remainingHours,
            totalAfterChange,
            reason: "Removed backlog entry",
          },
        });
      }
    });
  },
};
