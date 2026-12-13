import { prisma } from "../../config/prisma.js";
import {
  formatUtcDate,
  getTodayIstDateString,
  parseUtcDate,
  shiftUtcDateString,
} from "../../utils/date.js";
import { AppError } from "../../utils/response.js";
import type { CreateTaskInput, UpdateTaskInput } from "./planner.schema.js";

async function computeStudyStreak(): Promise<number> {
  const todayStr = getTodayIstDateString();
  const plans = await prisma.dailyPlan.findMany({
    where: {
      date: { lte: parseUtcDate(todayStr) },
      tasks: { some: { status: { in: ["COMPLETED", "PARTIAL"] } } },
    },
    select: { date: true },
    orderBy: { date: "desc" },
    take: 90,
  });

  if (plans.length === 0) return 0;

  const activeDates = new Set(plans.map((p) => formatUtcDate(p.date)));
  // Start counting from today if logged, otherwise from yesterday so streak doesn't break mid-day
  let cursor = activeDates.has(todayStr) ? todayStr : shiftUtcDateString(todayStr, -1);
  let streak = 0;

  while (activeDates.has(cursor)) {
    streak += 1;
    cursor = shiftUtcDateString(cursor, -1);
  }

  return streak;
}

function mapTask(task: {
  id: string;
  dailyPlanId: string;
  title: string;
  category: "LIVE_CLASS" | "BACKLOG_CLASS" | "DPP_PRACTICE" | "REVISION" | "TEST" | "GENERAL";
  chapterId: string | null;
  backlogItemId: string | null;
  lectureCount: number;
  plannedHours: number;
  actualHours: number;
  status: "PENDING" | "PARTIAL" | "COMPLETED";
  slipReason: string | null;
  syncedToTrack: boolean;
  chapter: { title: string; subject: { name: string } } | null;
}) {
  return {
    id: task.id,
    dailyPlanId: task.dailyPlanId,
    title: task.title,
    category: task.category,
    chapterId: task.chapterId,
    chapterTitle: task.chapter?.title ?? null,
    subjectName: task.chapter?.subject.name ?? null,
    backlogItemId: task.backlogItemId,
    lectureCount: task.lectureCount,
    plannedHours: task.plannedHours,
    actualHours: task.actualHours,
    status: task.status,
    slipReason: task.slipReason,
    syncedToTrack: task.syncedToTrack,
  };
}

function mapPlan(
  plan: {
    id: string;
    date: Date;
    dailyNote: string | null;
    tasks: Array<Parameters<typeof mapTask>[0]>;
  },
  streakDays?: number,
) {
  return {
    id: plan.id,
    date: formatUtcDate(plan.date),
    dailyNote: plan.dailyNote,
    tasks: plan.tasks.map(mapTask),
    ...(streakDays !== undefined ? { streakDays } : {}),
  };
}

export const plannerService = {
  async getOrInitPlan(dateStr: string) {
    const date = parseUtcDate(dateStr);
    const [plan, streakDays] = await Promise.all([
      prisma.dailyPlan.upsert({
        where: { date },
        update: {},
        create: { date },
        include: {
          tasks: {
            orderBy: { createdAt: "asc" },
            include: { chapter: { include: { subject: true } } },
          },
        },
      }),
      computeStudyStreak(),
    ]);
    return mapPlan(plan, streakDays);
  },

  async getHistory(fromStr: string, toStr: string) {
    const from = parseUtcDate(fromStr);
    const to = parseUtcDate(toStr);
    const plans = await prisma.dailyPlan.findMany({
      where: { date: { gte: from, lte: to } },
      orderBy: { date: "asc" },
      include: {
        tasks: {
          orderBy: { createdAt: "asc" },
          include: { chapter: { include: { subject: true } } },
        },
      },
    });
    return plans.map(mapPlan);
  },

  async saveDailyNote(dateStr: string, dailyNote: string) {
    const date = parseUtcDate(dateStr);
    const plan = await prisma.dailyPlan.upsert({
      where: { date },
      update: { dailyNote },
      create: { date, dailyNote },
      include: {
        tasks: {
          orderBy: { createdAt: "asc" },
          include: { chapter: { include: { subject: true } } },
        },
      },
    });
    return mapPlan(plan);
  },

  async createTask(dateStr: string, input: CreateTaskInput) {
    const date = parseUtcDate(dateStr);
    const plan = await prisma.dailyPlan.upsert({
      where: { date },
      update: {},
      create: { date },
    });

    const task = await prisma.studyTask.create({
      data: {
        dailyPlanId: plan.id,
        title: input.title,
        category: input.category,
        chapterId: input.chapterId ?? null,
        backlogItemId: input.backlogItemId ?? null,
        lectureCount: input.lectureCount ?? 1,
        plannedHours: input.plannedHours,
      },
      include: { chapter: { include: { subject: true } } },
    });

    return mapTask(task);
  },

  async updateTask(taskId: string, input: UpdateTaskInput) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.studyTask.findUnique({
        where: { id: taskId },
      });
      if (!existing) {
        throw new AppError(404, "NOT_FOUND", "Task not found");
      }

      const nextActualHours =
        input.status === "COMPLETED"
          ? input.actualHours ?? existing.plannedHours
          : input.status === "PARTIAL"
            ? input.actualHours ?? existing.actualHours
            : 0;

      const nextSlipReason =
        input.status === "COMPLETED"
          ? null
          : input.slipReason !== undefined
            ? input.slipReason
            : existing.slipReason;

      let nextSynced = existing.syncedToTrack;

      // Rule 1: LIVE_CLASS completion increments Chapter.completedLectures once
      if (
        existing.category === "LIVE_CLASS" &&
        input.status === "COMPLETED" &&
        !existing.syncedToTrack &&
        existing.chapterId
      ) {
        const chapter = await tx.chapter.findUnique({ where: { id: existing.chapterId } });
        if (chapter) {
          const incremented = chapter.completedLectures + existing.lectureCount;
          const nextTotal =
            chapter.totalLectures !== null
              ? Math.max(chapter.totalLectures, incremented)
              : incremented;

          await tx.chapter.update({
            where: { id: chapter.id },
            data: {
              status: chapter.status === "NOT_STARTED" ? "IN_PROGRESS" : chapter.status,
              startedAt: chapter.startedAt ?? new Date(),
              completedLectures: incremented,
              totalLectures: nextTotal,
            },
          });
          nextSynced = true;
        }
      }

      // Rule 2: BACKLOG_CLASS reduces linked BacklogItem remainingHours & logs BacklogLog
      if (existing.category === "BACKLOG_CLASS" && existing.backlogItemId) {
        const backlog = await tx.backlogItem.findUnique({
          where: { id: existing.backlogItemId },
        });
        if (backlog) {
          const deltaActual = Math.max(0, nextActualHours - existing.actualHours);
          const nextRemaining = Math.max(
            0,
            Number((backlog.remainingHours - deltaActual).toFixed(1)),
          );
          const completedTransition =
            input.status === "COMPLETED" && existing.status !== "COMPLETED";
          const nextPendingLectures = completedTransition
            ? Math.max(0, backlog.pendingLectures - existing.lectureCount)
            : backlog.pendingLectures;

          const nextBacklogStatus =
            nextRemaining <= 0
              ? "COMPLETED"
              : nextRemaining < backlog.initialHours
                ? "IN_PROGRESS"
                : backlog.status;

          await tx.backlogItem.update({
            where: { id: backlog.id },
            data: {
              remainingHours: nextRemaining,
              pendingLectures: nextPendingLectures,
              status: nextBacklogStatus,
              completedAt: nextRemaining <= 0 ? new Date() : backlog.completedAt,
            },
          });

          const clearedHours = Number((backlog.remainingHours - nextRemaining).toFixed(1));
          if (clearedHours > 0) {
            const agg = await tx.backlogItem.aggregate({
              where: { status: { not: "COMPLETED" } },
              _sum: { remainingHours: true },
            });
            const totalAfterChange = Number((agg._sum.remainingHours ?? 0).toFixed(1));

            await tx.backlogLog.create({
              data: {
                backlogItemId: backlog.id,
                deltaHours: -clearedHours,
                totalAfterChange,
                reason: "Cleared via daily task",
              },
            });
          }
        }
      }

      const updated = await tx.studyTask.update({
        where: { id: taskId },
        data: {
          status: input.status,
          actualHours: nextActualHours,
          slipReason: nextSlipReason,
          syncedToTrack: nextSynced,
        },
        include: { chapter: { include: { subject: true } } },
      });

      return mapTask(updated);
    });
  },

  async deleteTask(taskId: string) {
    const existing = await prisma.studyTask.findUnique({ where: { id: taskId } });
    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Task not found");
    }
    await prisma.studyTask.delete({ where: { id: taskId } });
  },
};
