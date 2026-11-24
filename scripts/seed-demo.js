/* Demo content on top of fixtures — run with: node --env-file=.env scripts/seed-demo.js */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const SUBJECTS = [
  ["Mathematics", "Grace"],
  ["Computer Science", "Alan"],
  ["Physics", "Grace"],
];

const TERMS = ["Term 1", "Term 2"];

function schoolDay(offset) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - offset);
  return d;
}

async function main() {
  const classes = await prisma.class.findMany({ orderBy: { name: "asc" } });
  const teachers = await prisma.teacher.findMany();
  const students = await prisma.student.findMany();

  const byDept = (needle) => teachers.find((t) => t.firstName === needle) ?? teachers[0];

  for (const cls of classes) {
    for (const [name, teacherFirst] of SUBJECTS) {
      const teacher = byDept(teacherFirst);
      await prisma.subject.upsert({
        where: { classId_name: { classId: cls.id, name } },
        create: { classId: cls.id, name, teacherId: teacher?.id ?? null },
        update: { teacherId: teacher?.id ?? null },
      });
    }
  }

  const subjects = await prisma.subject.findMany();

  // Attendance: last 12 days, deterministic mix.
  let day = 0;
  for (let offset = 11; offset >= 0; offset--) {
    const date = schoolDay(offset);
    for (const student of students) {
      const roll = (day + student.firstName.length + offset) % 10;
      const status = roll === 0 ? "ABSENT" : roll === 1 ? "LATE" : roll === 2 ? "EXCUSED" : "PRESENT";
      await prisma.attendance.create({
        data: { studentId: student.id, date, status },
      });
    }
    day++;
  }

  // Grades: two terms per subject.
  let seed = 7;
  for (const student of students) {
    const own = subjects.filter((s) => s.classId === student.classId);
    for (const subject of own) {
      for (let t = 0; t < TERMS.length; t++) {
        seed = (seed * 37 + 11) % 97;
        const score = 62 + (seed % 35);
        await prisma.grade.upsert({
          where: { subjectId_studentId_term: { subjectId: subject.id, studentId: student.id, term: TERMS[t] } },
          create: { subjectId: subject.id, studentId: student.id, term: TERMS[t], score, maxScore: 100 },
          update: { score },
        });
      }
    }
  }

  const counts = {
    classes: await prisma.class.count(),
    teachers: await prisma.teacher.count(),
    students: await prisma.student.count(),
    subjects: await prisma.subject.count(),
    attendance: await prisma.attendance.count(),
    grades: await prisma.grade.count(),
  };
  console.log("Demo data:", counts);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
