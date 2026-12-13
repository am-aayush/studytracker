import bcrypt from "bcryptjs";
import { env } from "../src/config/env.js";
import { prisma } from "../src/config/prisma.js";

interface ChapterSeed {
  title: string;
  totalLectures: number;
}

const CURRICULUM_SEED: Array<{
  name: string;
  code: string;
  sortOrder: number;
  chapters: ChapterSeed[];
}> = [
  {
    name: "Physics",
    code: "PHY",
    sortOrder: 1,
    chapters: [
      { title: "Units and Measurements", totalLectures: 13 },
      { title: "Mathematical Tools", totalLectures: 12 },
      { title: "Motion in a Straight Line", totalLectures: 16 },
      { title: "Motion in a Plane", totalLectures: 17 },
      { title: "Laws of Motion + Friction", totalLectures: 17 },
      { title: "Circular Motion", totalLectures: 10 },
      { title: "Work, Energy and Power", totalLectures: 12 },
      { title: "Centre of Mass & System of Particles", totalLectures: 15 },
      { title: "Rotational Motion", totalLectures: 19 },
      { title: "Gravitation", totalLectures: 7 },
      { title: "Mechanical Properties of Solids", totalLectures: 1 },
      { title: "Mechanical Properties of Fluids", totalLectures: 12 },
      { title: "Thermal Properties of Matter", totalLectures: 6 },
      { title: "Kinetic Theory & Thermodynamics", totalLectures: 5 },
      { title: "Simple Harmonic Motion", totalLectures: 6 },
      { title: "Waves", totalLectures: 5 },
    ],
  },
  {
    name: "Chemistry",
    code: "CHEM",
    sortOrder: 2,
    chapters: [
      // Physical Chemistry
      { title: "Some Basic Concepts of Chemistry", totalLectures: 20 },
      { title: "Structure of Atom", totalLectures: 15 },
      { title: "State of matter", totalLectures: 10 },
      { title: "Thermodynamics", totalLectures: 13 },
      { title: "Redox Reaction", totalLectures: 5 },
      { title: "Chemical Equilibrium", totalLectures: 8 },
      { title: "Ionic Equilibrium", totalLectures: 7 },
      // Inorganic Chemistry
      { title: "Classification of Elements and Periodicity in Properties", totalLectures: 13 },
      { title: "Chemical Bonding and Molecular Structure", totalLectures: 23 },
      { title: "P-block Elements (Group 13 and 14)", totalLectures: 5 },
      { title: "S-block Element", totalLectures: 2 },
      { title: "Hydrogen and its Compound", totalLectures: 1 },
      // Organic Chemistry
      { title: "Some Basic principles and Techniques (IUPAC Naming)", totalLectures: 10 },
      { title: "Some Basic principles and Techniques (GOC)", totalLectures: 16 },
      { title: "Some Basic principles and Techniques (Isomerism)", totalLectures: 11 },
      { title: "Hydrocarbon", totalLectures: 9 },
      { title: "Purification and Analysis of Organic Compound", totalLectures: 1 },
      { title: "Environmental Chemistry", totalLectures: 1 },
    ],
  },
  {
    name: "Mathematics",
    code: "MATH",
    sortOrder: 3,
    chapters: [
      { title: "Sets", totalLectures: 7 },
      { title: "Basic Mathematics", totalLectures: 20 },
      { title: "Quadratic Equations", totalLectures: 9 },
      { title: "Sequence and Series", totalLectures: 9 },
      { title: "Trigonometric Functions", totalLectures: 11 },
      { title: "Trigonometric Equation", totalLectures: 8 },
      { title: "Relation Function", totalLectures: 7 },
      { title: "Permutations and Combinations", totalLectures: 10 },
      { title: "Binomial theorem", totalLectures: 10 },
      { title: "Straight Lines", totalLectures: 13 },
      { title: "Circles", totalLectures: 10 },
      { title: "Conic Sections:Parabola", totalLectures: 9 },
      { title: "Conic Sections:Ellipse", totalLectures: 7 },
      { title: "Conic Sections:Hyperbola", totalLectures: 5 },
      { title: "Complex Number", totalLectures: 10 },
      { title: "Limits and Derivatives", totalLectures: 3 },
      { title: "Statistics", totalLectures: 4 },
      { title: "Probability", totalLectures: 2 },
      { title: "Introduction to Three Dimensional Geometry", totalLectures: 2 },
      { title: "Linear Inequalities", totalLectures: 2 },
      { title: "Solution of Triangle", totalLectures: 2 },
    ],
  },
];

async function main(): Promise<void> {
  const adminPin = env.SEED_ADMIN_PIN;
  const studentPin = env.SEED_STUDENT_PIN;

  console.log("Clearing existing database data...");
  await prisma.$transaction([
    prisma.backlogLog.deleteMany(),
    prisma.studyTask.deleteMany(),
    prisma.dailyPlan.deleteMany(),
    prisma.backlogItem.deleteMany(),
    prisma.testRecord.deleteMany(),
    prisma.chapter.deleteMany(),
    prisma.subject.deleteMany(),
    prisma.account.deleteMany(),
  ]);

  const [adminPinHash, studentPinHash] = await Promise.all([
    bcrypt.hash(adminPin, 10),
    bcrypt.hash(studentPin, 10),
  ]);

  await prisma.account.createMany({
    data: [
      {
        role: "ADMIN",
        name: env.SEED_ADMIN_NAME,
        pinHash: adminPinHash,
      },
      {
        role: "STUDENT",
        name: env.SEED_STUDENT_NAME,
        pinHash: studentPinHash,
      },
    ],
  });

  for (const subjectData of CURRICULUM_SEED) {
    const subject = await prisma.subject.create({
      data: {
        name: subjectData.name,
        code: subjectData.code,
        sortOrder: subjectData.sortOrder,
      },
    });

    await prisma.chapter.createMany({
      data: subjectData.chapters.map(({ title, totalLectures }, i) => ({
        subjectId: subject.id,
        title,
        sortOrder: i + 1,
        totalLectures,
      })),
    });
    console.log(`Seeded ${subjectData.name}: ${subjectData.chapters.length} chapters`);
  }

  console.log(
    "Seed completed: Accounts + Arjuna JEE 2027 curriculum (16 Physics, 18 Chemistry, 21 Mathematics chapters)",
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    throw err;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
