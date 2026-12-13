import { prisma } from "../../config/prisma.js";
import { formatUtcDate, parseUtcDate } from "../../utils/date.js";
import { AppError } from "../../utils/response.js";
import type { CreateTestInput, UpdateTestInput } from "./tests.schema.js";

function mapTest(record: {
  id: string;
  name: string;
  testDate: Date;
  attended: boolean;
  marksObtained: number | null;
  totalMarks: number;
  notes: string | null;
}) {
  return {
    id: record.id,
    name: record.name,
    testDate: formatUtcDate(record.testDate),
    attended: record.attended,
    marksObtained: record.marksObtained,
    totalMarks: record.totalMarks,
    notes: record.notes,
  };
}

export const testsService = {
  async listTests() {
    const records = await prisma.testRecord.findMany({
      orderBy: { testDate: "desc" },
    });

    const attended = records.filter((r) => r.attended && r.marksObtained !== null);
    const percentages = attended.map((r) =>
      r.totalMarks > 0 ? Math.round(((r.marksObtained ?? 0) / r.totalMarks) * 100) : 0,
    );
    const averagePercentage =
      percentages.length > 0
        ? Math.round(percentages.reduce((sum, p) => sum + p, 0) / percentages.length)
        : 0;
    const bestPercentage = percentages.length > 0 ? Math.max(...percentages) : 0;

    return {
      attendedCount: attended.length,
      totalCount: records.length,
      averagePercentage,
      bestPercentage,
      records: records.map(mapTest),
    };
  },

  async createTest(input: CreateTestInput) {
    const created = await prisma.testRecord.create({
      data: {
        name: input.name,
        testDate: parseUtcDate(input.testDate),
        attended: input.attended,
        marksObtained: input.attended ? input.marksObtained : null,
        totalMarks: input.totalMarks,
        notes: input.notes ?? null,
      },
    });
    return mapTest(created);
  },

  async updateTest(id: string, input: UpdateTestInput) {
    const existing = await prisma.testRecord.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Test record not found");
    }

    const nextAttended = input.attended ?? existing.attended;
    const updated = await prisma.testRecord.update({
      where: { id },
      data: {
        name: input.name ?? existing.name,
        testDate: input.testDate ? parseUtcDate(input.testDate) : existing.testDate,
        attended: nextAttended,
        marksObtained: nextAttended
          ? input.marksObtained !== undefined
            ? input.marksObtained
            : existing.marksObtained
          : null,
        totalMarks: input.totalMarks ?? existing.totalMarks,
        notes: input.notes !== undefined ? input.notes : existing.notes,
      },
    });
    return mapTest(updated);
  },

  async deleteTest(id: string) {
    const existing = await prisma.testRecord.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Test record not found");
    }
    await prisma.testRecord.delete({ where: { id } });
  },
};
