import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

const EMAIL = process.env.BOOTSTRAP_ADMIN_EMAIL || "admin@school.local";
const PASSWORD = process.env.BOOTSTRAP_ADMIN_PASSWORD || randomBytes(12).toString("hex");

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: EMAIL } });
  if (existing) {
    console.log(`Admin already exists: ${EMAIL}`);
    return;
  }
  const passwordHash = await bcrypt.hash(PASSWORD, 12);
  await prisma.user.create({ data: { email: EMAIL, passwordHash, role: "ADMIN" } });
  console.log(`Created admin: ${EMAIL} / ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
