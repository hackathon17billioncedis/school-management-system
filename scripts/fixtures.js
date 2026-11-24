/* Fixture users — run with: node --env-file=.env scripts/fixtures.js
   Creates an admin, two teachers, three students with known credentials. */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const PASSWORDS = {
  "admin@school.local": "schooladmin123",
  "grace.hopper@school.local": "gracehopper123",
  "alan.turing@school.local": "alanturing123",
  "ada@school.local": "adalovelace123",
  "marie@school.local": "mariecurie123",
  "charles@school.local": "charlsdarwin123",
};

const NAMES = {
  "ada@school.local": ["Ada", "Lovelace"],
  "marie@school.local": ["Marie", "Curie"],
  "charles@school.local": ["Charles", "Darwin"],
};

async function ensure(role, email) {
  const pw = await bcrypt.hash(PASSWORDS[email], 12);
  let user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash: pw, role } });
  } else {
    user = await prisma.user.create({ data: { email, passwordHash: pw, role } });
  }
  return user;
}

async function main() {
  await prisma.user.deleteMany({});

  // Admin
  await ensure("ADMIN", "admin@school.local");

  // Classes
  const c1 = await prisma.class.upsert({ where: { name: "11B" }, create: { name: "11B", gradeLevel: 11 }, update: {} });
  const c2 = await prisma.class.upsert({ where: { name: "10A" }, create: { name: "10A", gradeLevel: 10 }, update: {} });

  // Teachers
  const t1 = await ensure("TEACHER", "grace.hopper@school.local");
  const t2 = await ensure("TEACHER", "alan.turing@school.local");
  await prisma.teacher.upsert({ where: { userId: t1.id }, create: { userId: t1.id, firstName: "Grace", lastName: "Hopper", department: "Mathematics", classId: c1.id }, update: { classId: c1.id } });
  await prisma.teacher.upsert({ where: { userId: t2.id }, create: { userId: t2.id, firstName: "Alan", lastName: "Turing", department: "Computer Science", classId: c2.id }, update: { classId: c2.id } });

  // Students
  const emails = ["ada@school.local", "marie@school.local", "charles@school.local"];
  for (let i = 0; i < emails.length; i++) {
    const u = await ensure("STUDENT", emails[i]);
    const name = NAMES[emails[i]];
    await prisma.student.upsert({
      where: { userId: u.id },
      create: {
        userId: u.id,
        firstName: name[0],
        lastName: name[1],
        dateOfBirth: new Date("2005-02-0" + (i + 1)),
        classId: i % 2 === 0 ? c1.id : c2.id,
      },
      update: { firstName: name[0], lastName: name[1] },
    });
  }

  console.log("Created users (email / password):");
  for (const [email, password] of Object.entries(PASSWORDS)) {
    console.log(`  ${email} / ${password}`);
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
