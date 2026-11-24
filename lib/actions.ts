import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { hash } from "bcryptjs";
import {
  validateEmail,
  validatePassword,
  validateName,
  validateNonEmpty,
  isDateString,
} from "@/lib/validators";

export type Role = "ADMIN" | "TEACHER" | "STUDENT";

export async function registerUser(data: {
  email: string;
  password: string;
  role: Role;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  classId?: string;
  department?: string;
}) {
  const email = validateEmail(data.email);
  if (!email) throw new Error("INVALID_EMAIL");
  const password = validatePassword(data.password);
  if (!password) throw new Error("WEAK_PASSWORD");
  const role = data.role;
  if (!["ADMIN", "TEACHER", "STUDENT"].includes(role)) throw new Error("BAD_ROLE");

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) throw new Error("EMAIL_EXISTS");

  const passwordHash = await hash(data.password, 12);

  await db.$transaction(async (tx) => {
    const user = await tx.user.create({ data: { email, passwordHash, role } });

    if (role === "STUDENT") {
      const firstName = validateName(data.firstName ?? "");
      const lastName = validateName(data.lastName ?? "");
      if (!firstName || !lastName) throw new Error("NAME_REQUIRED");
      const dateOfBirth = data.dateOfBirth;
      if (!dateOfBirth || !isDateString(dateOfBirth)) throw new Error("DOB_REQUIRED");
      await tx.student.create({
        data: {
          userId: user.id,
          firstName,
          lastName,
          dateOfBirth: new Date(dateOfBirth),
          classId: data.classId || undefined,
        },
      });
    } else if (role === "TEACHER") {
      const firstName = validateName(data.firstName ?? "");
      const lastName = validateName(data.lastName ?? "");
      if (!firstName || !lastName) throw new Error("NAME_REQUIRED");
      const department = validateNonEmpty(data.department ?? "", "Department");
      if (!department) throw new Error("DEPT_REQUIRED");
      await tx.teacher.create({
        data: {
          userId: user.id,
          firstName,
          lastName,
          department,
          classId: data.classId || undefined,
        },
      });
    }
  });

  revalidatePath("/admin/students");
  revalidatePath("/admin/teachers");
  revalidatePath("/teacher");
  revalidatePath("/student");
  revalidatePath("/auth/login");
}

export async function createStudent(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  dateOfBirth: string;
  classId?: string;
  enrollmentDate?: string;
}) {
  const email = validateEmail(data.email);
  if (!email) throw new Error("INVALID_EMAIL");
  const password = validatePassword(data.password);
  if (!password) throw new Error("WEAK_PASSWORD");
  const firstName = validateName(data.firstName);
  if (!firstName) throw new Error("FIRST_NAME_REQUIRED");
  const lastName = validateName(data.lastName);
  if (!lastName) throw new Error("LAST_NAME_REQUIRED");
  const dateOfBirth = data.dateOfBirth;
  if (!dateOfBirth || !isDateString(dateOfBirth)) throw new Error("DOB_REQUIRED");

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) throw new Error("EMAIL_EXISTS");

  const passwordHash = await hash(data.password, 12);

  await db.$transaction(async (tx) => {
    const user = await tx.user.create({ data: { email, passwordHash, role: "STUDENT" } });
    await tx.student.create({
      data: {
        userId: user.id,
        firstName,
        lastName,
        dateOfBirth: new Date(dateOfBirth),
        classId: data.classId || undefined,
        enrollmentDate: data.enrollmentDate ? new Date(data.enrollmentDate) : undefined,
      },
    });
  });

  revalidatePath("/admin/students");
}

export async function updateStudent(
  id: string,
  data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    dateOfBirth?: string;
    classId?: string | null;
    enrollmentDate?: string;
  }
) {
  const student = await db.student.findUnique({ where: { id }, include: { user: true } });
  if (!student) throw new Error("NOT_FOUND");

  const email = data.email !== undefined ? validateEmail(data.email) : undefined;
  if (email && email !== student.user.email) {
    const exists = await db.user.findUnique({ where: { email } });
    if (exists && exists.id !== student.user.id) throw new Error("EMAIL_EXISTS");
  }
  if (data.firstName !== undefined) {
    const n = validateName(data.firstName);
    if (!n) throw new Error("FIRST_NAME_REQUIRED");
  }
  if (data.lastName !== undefined) {
    const n = validateName(data.lastName);
    if (!n) throw new Error("LAST_NAME_REQUIRED");
  }
  if (data.dateOfBirth !== undefined && !isDateString(data.dateOfBirth)) {
    throw new Error("BAD_DATE");
  }
  if (data.classId !== undefined && data.classId !== null) {
    const cls = await db.class.findUnique({ where: { id: data.classId } });
    if (!cls) throw new Error("CLASS_NOT_FOUND");
  }

  await db.$transaction(async (tx) => {
    const update: Record<string, unknown> = {
      ...(data.firstName !== undefined ? { firstName: validateName(data.firstName) } : {}),
      ...(data.lastName !== undefined ? { lastName: validateName(data.lastName) } : {}),
      ...(email ? { user: { update: { email } } } : {}),
      ...(data.dateOfBirth ? { dateOfBirth: new Date(data.dateOfBirth) } : {}),
      ...(data.enrollmentDate ? { enrollmentDate: new Date(data.enrollmentDate) } : {}),
    };
    if (data.classId !== undefined) update.classId = data.classId;
    await tx.student.update({ where: { id }, data: update as never });
  });

  revalidatePath("/admin/students");
}

export async function deleteStudent(id: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("FORBIDDEN");
  const student = await db.student.findUnique({ where: { id } });
  if (!student) throw new Error("NOT_FOUND");
  await db.user.delete({ where: { id: student.userId } });
  revalidatePath("/admin/students");
}

export async function createTeacher(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  department: string;
  classId?: string;
}) {
  const email = validateEmail(data.email);
  if (!email) throw new Error("INVALID_EMAIL");
  const password = validatePassword(data.password);
  if (!password) throw new Error("WEAK_PASSWORD");
  const firstName = validateName(data.firstName);
  if (!firstName) throw new Error("FIRST_NAME_REQUIRED");
  const lastName = validateName(data.lastName);
  if (!lastName) throw new Error("LAST_NAME_REQUIRED");
  const department = validateNonEmpty(data.department, "Department");
  if (!department) throw new Error("DEPT_REQUIRED");
  const classId = data.classId || undefined;
  if (classId) {
    const cls = await db.class.findUnique({ where: { id: classId } });
    if (!cls) throw new Error("CLASS_NOT_FOUND");
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) throw new Error("EMAIL_EXISTS");

  const passwordHash = await hash(data.password, 12);

  await db.$transaction(async (tx) => {
    const user = await tx.user.create({ data: { email, passwordHash, role: "TEACHER" } });
    await tx.teacher.create({
      data: { userId: user.id, firstName, lastName, department, classId },
    });
  });

  revalidatePath("/admin/teachers");
}

export async function updateTeacher(
  id: string,
  data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    department?: string;
    classId?: string | null;
  }
) {
  const teacher = await db.teacher.findUnique({ where: { id }, include: { user: true } });
  if (!teacher) throw new Error("NOT_FOUND");
  if (data.email !== undefined) {
    const email = validateEmail(data.email);
    if (!email) throw new Error("INVALID_EMAIL");
    const exists = await db.user.findUnique({ where: { email } });
    if (exists && exists.id !== teacher.user.id) throw new Error("EMAIL_EXISTS");
  }
  if (data.firstName !== undefined && !validateName(data.firstName)) throw new Error("FIRST_NAME_REQUIRED");
  if (data.lastName !== undefined && !validateName(data.lastName)) throw new Error("LAST_NAME_REQUIRED");
  if (data.department !== undefined && !validateNonEmpty(data.department, "Department")) throw new Error("DEPT_REQUIRED");
  if (data.classId !== undefined && data.classId !== null) {
    const cls = await db.class.findUnique({ where: { id: data.classId } });
    if (!cls) throw new Error("CLASS_NOT_FOUND");
  }

  await db.$transaction(async (tx) => {
    const update: Record<string, unknown> = {
      ...(data.firstName !== undefined ? { firstName: validateName(data.firstName) } : {}),
      ...(data.lastName !== undefined ? { lastName: validateName(data.lastName) } : {}),
      ...(data.email !== undefined ? { user: { update: { email: validateEmail(data.email) } } } : {}),
      ...(data.department !== undefined ? { department: validateNonEmpty(data.department, "Department") } : {}),
    };
    if (data.classId !== undefined) update.classId = data.classId;
    await tx.teacher.update({ where: { id }, data: update as never });
  });

  revalidatePath("/admin/teachers");
}

export async function deleteTeacher(id: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("FORBIDDEN");
  const teacher = await db.teacher.findUnique({ where: { id } });
  if (!teacher) throw new Error("NOT_FOUND");
  await db.user.delete({ where: { id: teacher.userId } });
  revalidatePath("/admin/teachers");
}

export async function createClass(data: { name: string; gradeLevel: number }) {
  const name = validateNonEmpty(data.name, "Class name");
  if (!name) throw new Error("NAME_REQUIRED");
  const gradeLevel = data.gradeLevel;
  if (!Number.isInteger(gradeLevel) || gradeLevel < 1 || gradeLevel > 12) {
    throw new Error("BAD_GRADE");
  }
  const existing = await db.class.findUnique({ where: { name } });
  if (existing) throw new Error("CLASS_EXISTS");
  await db.class.create({ data: { name, gradeLevel } });
  revalidatePath("/admin/classes");
}

export async function assignTeacherToClass(classId: string, teacherId: string) {
  const cls = await db.class.findUnique({ where: { id: classId } });
  if (!cls) throw new Error("CLASS_NOT_FOUND");
  const teacher = await db.teacher.findUnique({ where: { id: teacherId } });
  if (!teacher) throw new Error("TEACHER_NOT_FOUND");
  await db.$transaction(async (tx) => {
    await tx.class.update({ where: { id: classId }, data: { teachers: { connect: { id: teacherId } } } });
  });
  revalidatePath("/admin/classes");
}

export async function createSubject(data: {
  name: string;
  classId: string;
  teacherId?: string;
}) {
  const name = validateNonEmpty(data.name, "Subject name");
  if (!name) throw new Error("NAME_REQUIRED");
  const classId = data.classId;
  if (!classId) throw new Error("CLASS_REQUIRED");
  const cls = await db.class.findUnique({ where: { id: classId } });
  if (!cls) throw new Error("CLASS_NOT_FOUND");
  const existing = await db.subject.findUnique({
    where: { classId_name: { classId, name } },
  });
  if (existing) throw new Error("SUBJECT_EXISTS");
  if (data.teacherId) {
    const teacher = await db.teacher.findUnique({ where: { id: data.teacherId } });
    if (!teacher) throw new Error("TEACHER_NOT_FOUND");
  }
  await db.subject.create({ data: { name, classId, teacherId: data.teacherId || undefined } });
  revalidatePath("/admin/subjects");
}

// ---------------- Teacher actions ----------------

export async function saveAttendance(
  classId: string,
  date: string,
  attendance: Array<{ studentId: string; status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" }>
) {
  const session = await auth();
  if (!session || session.user?.role !== "TEACHER") throw new Error("FORBIDDEN");
  const cls = await db.class.findUnique({ where: { id: classId } });
  if (!cls) throw new Error("CLASS_NOT_FOUND");

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) throw new Error("BAD_DATE");

  await db.$transaction(async (tx) => {
    for (const entry of attendance) {
      const student = await tx.student.findUnique({ where: { id: entry.studentId } });
      if (!student) continue;
      if (student.classId !== classId) continue;
      const existing = await tx.attendance.findFirst({
        where: { studentId: student.id, date: parsedDate },
      });
      if (existing) {
        await tx.attendance.update({
          where: { id: existing.id },
          data: { status: entry.status },
        });
      } else {
        await tx.attendance.create({
          data: { studentId: student.id, date: parsedDate, status: entry.status },
        });
      }
    }
  });

  revalidatePath("/teacher/attendance");
}

export async function listClassStudents(classId: string) {
  const session = await auth();
  if (!session || session.user?.role !== "TEACHER") throw new Error("FORBIDDEN");
  const students = await db.student.findMany({
    where: { classId },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  return students.map((s) => ({ id: s.id, firstName: s.firstName, lastName: s.lastName }));
}

export async function saveGrade(
  subjectId: string,
  studentId: string,
  score: number,
  term: string
) {
  const session = await auth();
  if (!session || session.user?.role !== "TEACHER") throw new Error("FORBIDDEN");
  const subject = await db.subject.findUnique({ where: { id: subjectId }, include: { class: true } });
  if (!subject) throw new Error("SUBJECT_NOT_FOUND");
  const student = await db.student.findUnique({ where: { id: studentId } });
  if (!student) throw new Error("STUDENT_NOT_FOUND");

  const parsedScore = Math.floor(Number(score));
  if (!Number.isInteger(parsedScore) || parsedScore < 0) throw new Error("BAD_SCORE");
  if (!term.trim()) throw new Error("TERM_REQUIRED");
  if (student.classId !== subject.classId) throw new Error("CLASS_MISMATCH");

  await db.$transaction(async (tx) => {
    await tx.grade.upsert({
      where: { subjectId_studentId_term: { subjectId, studentId, term } },
      update: { score: parsedScore },
      create: { subjectId, studentId, score: parsedScore, term },
    });
  });

  revalidatePath("/teacher/grades");
}
