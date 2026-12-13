import { prisma } from "../../config/prisma.js";
import {
  formatShortUtcLabel,
  formatUtcDate,
  getTodayIstDateString,
  parseUtcDate,
  shiftUtcDateString,
} from "../../utils/date.js";

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

type Range = "7d" | "30d";

async function buildHoursAndTasks(range: Range) {
  const daysCount = range === "7d" ? 7 : 30;
  const todayStr = getTodayIstDateString();
  const startStr = shiftUtcDateString(todayStr, -(daysCount - 1));
  const startDate = parseUtcDate(startStr);
  const endDate = parseUtcDate(todayStr);

  const plans = await prisma.dailyPlan.findMany({
    where: { date: { gte: startDate, lte: endDate } },
    include: { tasks: true },
    orderBy: { date: "asc" },
  });

  const planMap = new Map<string, (typeof plans)[number]>();
  for (const plan of plans) {
    planMap.set(formatUtcDate(plan.date), plan);
  }

  const hoursSeries: Array<{ day: string; planned: number; actual: number }> = [];
  let completed = 0;
  let partial = 0;
  let pending = 0;

  for (let i = 0; i < daysCount; i += 1) {
    const dateStr = shiftUtcDateString(startStr, i);
    const dateObj = parseUtcDate(dateStr);
    const plan = planMap.get(dateStr);
    const tasks = plan?.tasks ?? [];

    const planned = Number(tasks.reduce((s, t) => s + t.plannedHours, 0).toFixed(1));
    const actual = Number(tasks.reduce((s, t) => s + t.actualHours, 0).toFixed(1));

    for (const task of tasks) {
      if (task.status === "COMPLETED") completed += 1;
      else if (task.status === "PARTIAL") partial += 1;
      else pending += 1;
    }

    const label =
      range === "7d" ? WEEKDAY_SHORT[dateObj.getUTCDay()] : formatShortUtcLabel(dateObj);
    hoursSeries.push({ day: label, planned, actual });
  }

  return {
    todayStr,
    startStr,
    hoursSeries,
    completed,
    partial,
    pending,
    totalTasksInRange: completed + partial + pending,
    plans,
  };
}

async function buildBacklogTrend(range: Range) {
  const daysCount = range === "7d" ? 7 : 30;
  const todayStr = getTodayIstDateString();
  const startStr = shiftUtcDateString(todayStr, -(daysCount - 1));
  const startDate = parseUtcDate(startStr);

  const activeAgg = await prisma.backlogItem.aggregate({
    where: { status: { not: "COMPLETED" } },
    _sum: { remainingHours: true },
  });
  const currentPendingHours = Number((activeAgg._sum.remainingHours ?? 0).toFixed(1));

  const logs = await prisma.backlogLog.findMany({
    where: { loggedAt: { gte: startDate } },
    orderBy: { loggedAt: "asc" },
  });

  if (logs.length === 0) {
    const points: Array<{ day: string; hours: number }> = [];
    for (let i = 0; i < daysCount; i += range === "7d" ? 1 : 5) {
      const dateObj = parseUtcDate(shiftUtcDateString(startStr, i));
      points.push({ day: formatShortUtcLabel(dateObj), hours: currentPendingHours });
    }
    return { currentPendingHours, backlogTrend: points, weeklyDelta: 0 };
  }

  const byDay = new Map<string, number>();
  for (const log of logs) {
    byDay.set(formatUtcDate(log.loggedAt), Number(log.totalAfterChange.toFixed(1)));
  }

  const points: Array<{ day: string; hours: number }> = [];
  let running = logs[0].totalAfterChange - logs[0].deltaHours;
  for (let i = 0; i < daysCount; i += 1) {
    const dateStr = shiftUtcDateString(startStr, i);
    if (byDay.has(dateStr)) {
      running = byDay.get(dateStr)!;
    }
    if (range === "7d" || i % 5 === 0 || i === daysCount - 1) {
      points.push({
        day: formatShortUtcLabel(parseUtcDate(dateStr)),
        hours: Number(running.toFixed(1)),
      });
    }
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weeklyDelta = Number(
    logs
      .filter((l) => l.loggedAt >= sevenDaysAgo)
      .reduce((sum, l) => sum + l.deltaHours, 0)
      .toFixed(1),
  );

  return { currentPendingHours, backlogTrend: points, weeklyDelta };
}

export const analyticsService = {
  async getStudentAnalytics(range: Range) {
    const [hoursData, backlogData, subjects] = await Promise.all([
      buildHoursAndTasks(range),
      buildBacklogTrend(range),
      prisma.subject.findMany({
        orderBy: { sortOrder: "asc" },
        include: { chapters: true },
      }),
    ]);

    const subjectProgress = subjects.map((sub) => {
      const total = sub.chapters.reduce((s, c) => s + (c.totalLectures ?? 0), 0);
      const done = sub.chapters.reduce((s, c) => s + c.completedLectures, 0);
      const value = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        subject: sub.name === "Mathematics" ? "Maths" : sub.name,
        value,
      };
    });

    return {
      range,
      totalTasksInRange: hoursData.totalTasksInRange,
      hoursSeries: hoursData.hoursSeries,
      backlogTrend: backlogData.backlogTrend,
      taskBreakdown: [
        { name: "Completed" as const, value: hoursData.completed },
        { name: "Partial" as const, value: hoursData.partial },
        { name: "Pending" as const, value: hoursData.pending },
      ],
      subjectProgress,
    };
  },

  async getAdminAnalytics(range: Range) {
    const [hoursData, backlogData, tests] = await Promise.all([
      buildHoursAndTasks(range),
      buildBacklogTrend(range),
      prisma.testRecord.findMany({ orderBy: { testDate: "asc" } }),
    ]);

    const weeklyActualHours = Number(
      hoursData.hoursSeries.reduce((s, d) => s + d.actual, 0).toFixed(1),
    );
    const weeklyPlannedHours = Number(
      hoursData.hoursSeries.reduce((s, d) => s + d.planned, 0).toFixed(1),
    );
    const taskCompletionRate =
      hoursData.totalTasksInRange > 0
        ? Math.round((hoursData.completed / hoursData.totalTasksInRange) * 100)
        : 0;

    const attendedTests = tests.filter((t) => t.attended && t.marksObtained !== null);
    const testAttendanceRate =
      tests.length > 0 ? Math.round((attendedTests.length / tests.length) * 100) : 0;
    const testAverageScore =
      attendedTests.length > 0
        ? Math.round(
            attendedTests.reduce(
              (s, t) => s + ((t.marksObtained ?? 0) / t.totalMarks) * 100,
              0,
            ) / attendedTests.length,
          )
        : 0;

    // Check yesterday's reflection alert
    const yesterdayStr = shiftUtcDateString(hoursData.todayStr, -1);
    const yesterdayPlan = hoursData.plans.find((p) => formatUtcDate(p.date) === yesterdayStr);
    let missedReflectionAlert: string | null = null;
    if (!yesterdayPlan || yesterdayPlan.tasks.length === 0) {
      missedReflectionAlert = "No study tasks were logged yesterday.";
    } else if (!yesterdayPlan.dailyNote) {
      missedReflectionAlert =
        "No end-of-day reflection was logged yesterday. Study tasks were updated.";
    }

    // Slip reasons breakdown from tasks in range
    const slipCounts = new Map<string, number>();
    let slipTotal = 0;
    for (const plan of hoursData.plans) {
      for (const task of plan.tasks) {
        if (task.status !== "COMPLETED" && task.slipReason) {
          slipCounts.set(task.slipReason, (slipCounts.get(task.slipReason) ?? 0) + 1);
          slipTotal += 1;
        }
      }
    }

    const tones: Array<"rose" | "amber" | "indigo" | "slate"> = [
      "rose",
      "amber",
      "indigo",
      "slate",
    ];
    const slipReasons = Array.from(slipCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([reason, count], idx) => ({
        reason,
        percentage: slipTotal > 0 ? Math.round((count / slipTotal) * 100) : 0,
        tone: tones[idx % tones.length],
      }));

    const testPerformance = attendedTests.slice(-6).map((t) => ({
      name: t.name.replace("Arjuna JEE ", ""),
      score: t.totalMarks > 0 ? Math.round(((t.marksObtained ?? 0) / t.totalMarks) * 100) : 0,
    }));

    // Previous 7 days comparison
    const prevEndStr = shiftUtcDateString(hoursData.todayStr, -7);
    const prevStartStr = shiftUtcDateString(prevEndStr, -6);
    const prevPlans = await prisma.dailyPlan.findMany({
      where: {
        date: { gte: parseUtcDate(prevStartStr), lte: parseUtcDate(prevEndStr) },
      },
      include: { tasks: true },
    });
    const prevHours = Number(
      prevPlans
        .flatMap((p) => p.tasks)
        .reduce((s, t) => s + t.actualHours, 0)
        .toFixed(1),
    );
    const daysLoggedCurrent = hoursData.plans.filter((p) => p.tasks.length > 0).length;
    const daysLoggedPrev = prevPlans.filter((p) => p.tasks.length > 0).length;

    return {
      range,
      pendingBacklogHours: backlogData.currentPendingHours,
      backlogWeeklyDelta: backlogData.weeklyDelta,
      weeklyActualHours,
      weeklyPlannedHours,
      taskCompletionRate,
      partialTaskCount: hoursData.partial,
      testAttendanceRate,
      testAverageScore,
      missedReflectionAlert,
      weeklyComparison: {
        hoursStudied: { current: weeklyActualHours, previous: prevHours },
        backlogCleared: {
          current: Math.max(0, Number((-backlogData.weeklyDelta).toFixed(1))),
          previous: 0,
        },
        daysLogged: { current: daysLoggedCurrent, previous: daysLoggedPrev },
      },
      backlogTrend: backlogData.backlogTrend,
      hoursSeries: hoursData.hoursSeries,
      slipReasons,
      testPerformance,
    };
  },
};
