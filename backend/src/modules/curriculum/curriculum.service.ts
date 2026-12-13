import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/response.js";
import type {
  CloseChapterInput,
  CreateChapterInput,
  StartChapterInput,
  UpdateProgressInput,
} from "./curriculum.schema.js";

function mapChapter(
  chapter: {
    id: string;
    subjectId: string;
    title: string;
    sortOrder: number;
    status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
    totalLectures: number | null;
    completedLectures: number;
    recordedLectureCount: number | null;
    startedAt: Date | null;
    closedAt: Date | null;
  },
  subjectName: string,
  subjectCode: string,
) {
  return {
    id: chapter.id,
    subjectId: chapter.subjectId,
    subjectName,
    subjectCode,
    title: chapter.title,
    sortOrder: chapter.sortOrder,
    status: chapter.status,
    totalLectures: chapter.totalLectures,
    completedLectures: chapter.completedLectures,
    recordedLectureCount: chapter.recordedLectureCount,
    startedAt: chapter.startedAt?.toISOString() ?? null,
    closedAt: chapter.closedAt?.toISOString() ?? null,
  };
}

export const curriculumService = {
  async listCurriculum() {
    const subjects = await prisma.subject.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        chapters: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    return subjects.map((sub) => ({
      id: sub.id,
      name: sub.name,
      code: sub.code,
      sortOrder: sub.sortOrder,
      chapters: sub.chapters.map((c) => mapChapter(c, sub.name, sub.code)),
    }));
  },

  async createChapter(input: CreateChapterInput) {
    const subject = await prisma.subject.findUnique({
      where: { name: input.subjectName },
      include: { chapters: { select: { sortOrder: true } } },
    });

    if (!subject) {
      throw new AppError(404, "NOT_FOUND", `Subject ${input.subjectName} not found`);
    }

    const maxOrder = subject.chapters.reduce((max, c) => Math.max(max, c.sortOrder), 0);

    const chapter = await prisma.chapter.create({
      data: {
        subjectId: subject.id,
        title: input.title,
        sortOrder: maxOrder + 1,
      },
    });

    return mapChapter(chapter, subject.name, subject.code);
  },

  async startChapter(chapterId: string, input: StartChapterInput) {
    const existing = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { subject: true },
    });
    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Chapter not found");
    }

    const updated = await prisma.chapter.update({
      where: { id: chapterId },
      data: {
        status: "IN_PROGRESS",
        totalLectures: input.totalLectures,
        startedAt: existing.startedAt ?? new Date(),
      },
      include: { subject: true },
    });

    return mapChapter(updated, updated.subject.name, updated.subject.code);
  },

  async updateProgress(chapterId: string, input: UpdateProgressInput) {
    const existing = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { subject: true },
    });
    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Chapter not found");
    }

    const nextCompleted = Math.max(0, input.completedLectures ?? existing.completedLectures);
    const baseTotal = input.totalLectures ?? existing.totalLectures;
    const nextTotal = baseTotal !== null ? Math.max(baseTotal, nextCompleted) : nextCompleted;

    const updated = await prisma.chapter.update({
      where: { id: chapterId },
      data: {
        totalLectures: nextTotal,
        completedLectures: nextCompleted,
      },
      include: { subject: true },
    });

    return mapChapter(updated, updated.subject.name, updated.subject.code);
  },

  async closeChapter(chapterId: string, input: CloseChapterInput) {
    const existing = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { subject: true },
    });
    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Chapter not found");
    }

    const minLectures = existing.totalLectures ?? 1;
    if (existing.completedLectures < minLectures) {
      throw new AppError(
        400,
        "MIN_LECTURES_NOT_MET",
        `Complete at least ${minLectures} lectures before closing this chapter.`,
      );
    }

    const finalCount = Math.max(existing.completedLectures, input.recordedLectureCount);
    const updated = await prisma.chapter.update({
      where: { id: chapterId },
      data: {
        status: "COMPLETED",
        totalLectures: finalCount,
        completedLectures: finalCount,
        recordedLectureCount: finalCount,
        closedAt: new Date(),
      },
      include: { subject: true },
    });

    return mapChapter(updated, updated.subject.name, updated.subject.code);
  },

  async reopenChapter(chapterId: string) {
    const existing = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { subject: true },
    });
    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Chapter not found");
    }

    const updated = await prisma.chapter.update({
      where: { id: chapterId },
      data: {
        status: "IN_PROGRESS",
        closedAt: null,
      },
      include: { subject: true },
    });

    return mapChapter(updated, updated.subject.name, updated.subject.code);
  },
};
