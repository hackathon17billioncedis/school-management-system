"use server";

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

async function requireRole(...roles: Role[]) {
  const session = await auth();
  const role = session?.user?.role as Role | undefined;
  if (!session || !role || !roles.includes(role)) throw new Error("You are not allowed to do that");
  return session;
}

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL: "Enter a valid email address",
  WEAK_PASSWORD: "Password must be at least 8 characters",
  EMAIL_EXISTS: "An account with that email already exists",
  NAME_REQUIRED: "First and last name are required",
  FIRST_NAME_REQUIRED: "First name is required",
  LAST_NAME_REQUIRED: "Last name is required",
  DOB_REQUIRED: "Date of birth is required",
  DEPT_REQUIRED: "Department is required",
  CLASS_NOT_FOUND: "That class no longer exists",
  CLASS_EXISTS: "A class with that name already exists",
  BAD_GRADE: "Grade level must be between 1 and 12",
  SUBJECT_EXISTS: "That class already has a subject with this name",
  CLASS_REQUIRED: "Pick a class",
  BAD_SCORE: "Scores must be whole numbers from 0 to 100",
  TERM_REQUIRED: "Enter a term",
  BAD_ROLE: "Choose student or teacher",
  BAD_DATE: "Enter a valid date",
  NOT_FOUND: "Record not found",
};

// Server actions lose custom error messages in production, so return them instead.
export type ActionResult = { ok: true } | { ok: false; error: string };
async function run(fn: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await fn();
    return { ok: true };
  } catch (err) {
    const code = (err as Error)?.message ?? "";
    console.error("[action]", err);
    return { ok: false, error: MESSAGES[code] ?? (code.startsWith("You ") ? code : "Something went wrong. Please try again.") };
  }
}

async function _registerUser(data: {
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
  if (!["TEACHER", "STUDENT"].includes(role)) throw new Error("BAD_ROLE");

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) throw new Error("EMAIL_EXISTS");

  const passwordHash = await hash(password, 12);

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

async function _createStudent(data: {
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

  const passwordHash = await hash(password, 12);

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

async function _updateStudent(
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
    if (data.classId !== undefined) update.class = data.classId ? { connect: { id: data.classId } } : { disconnect: true };
    await tx.student.update({ where: { id }, data: update as never });
  });

  revalidatePath("/admin/students");
}

async function _deleteStudent(id: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("You are not allowed to do that");
  const student = await db.student.findUnique({ where: { id } });
  if (!student) throw new Error("NOT_FOUND");
  await db.user.delete({ where: { id: student.userId } });
  revalidatePath("/admin/students");
}

async function _createTeacher(data: {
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

  const passwordHash = await hash(password, 12);

  await db.$transaction(async (tx) => {
    const user = await tx.user.create({ data: { email, passwordHash, role: "TEACHER" } });
    await tx.teacher.create({
      data: { userId: user.id, firstName, lastName, department, classId },
    });
  });

  revalidatePath("/admin/teachers");
}

async function _updateTeacher(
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
    if (data.classId !== undefined) update.class = data.classId ? { connect: { id: data.classId } } : { disconnect: true };
    await tx.teacher.update({ where: { id }, data: update as never });
  });

  revalidatePath("/admin/teachers");
}

async function _deleteTeacher(id: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("You are not allowed to do that");
  const teacher = await db.teacher.findUnique({ where: { id } });
  if (!teacher) throw new Error("NOT_FOUND");
  await db.user.delete({ where: { id: teacher.userId } });
  revalidatePath("/admin/teachers");
}

async function _createClass(data: { name: string; gradeLevel: number }) {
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

async function _assignTeacherToClass(classId: string, teacherId: string) {
  const cls = await db.class.findUnique({ where: { id: classId } });
  if (!cls) throw new Error("CLASS_NOT_FOUND");
  const teacher = await db.teacher.findUnique({ where: { id: teacherId } });
  if (!teacher) throw new Error("TEACHER_NOT_FOUND");
  await db.$transaction(async (tx) => {
    await tx.class.update({ where: { id: classId }, data: { teachers: { connect: { id: teacherId } } } });
  });
  revalidatePath("/admin/classes");
}

async function _createSubject(data: {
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

async function _saveAttendance(
  classId: string,
  date: string,
  attendance: Array<{ studentId: string; status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" }>
) {
  const session = await auth();
  if (!session || session.user?.role !== "TEACHER") throw new Error("You are not allowed to do that");
  const cls = await db.class.findUnique({ where: { id: classId } });
  if (!cls) throw new Error("CLASS_NOT_FOUND");
  const me = await db.teacher.findUnique({ where: { userId: session.user.id } });
  if (me?.classId !== classId) throw new Error("You can only take attendance for your own class");

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00.000Z`);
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


async function _saveGrade(
  subjectId: string,
  studentId: string,
  score: number,
  term: string
) {
  const session = await auth();
  if (!session || session.user?.role !== "TEACHER") throw new Error("You are not allowed to do that");
  const subject = await db.subject.findUnique({ where: { id: subjectId }, include: { class: true } });
  if (!subject) throw new Error("SUBJECT_NOT_FOUND");
  const student = await db.student.findUnique({ where: { id: studentId } });
  if (!student) throw new Error("STUDENT_NOT_FOUND");

  const parsedScore = Math.floor(Number(score));
  if (!Number.isInteger(parsedScore) || parsedScore < 0 || parsedScore > 100) throw new Error("BAD_SCORE");
  term = term.trim();
  if (!term) throw new Error("TERM_REQUIRED");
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

// ---------------- Public server actions ----------------
// Each one checks the caller's role and returns { ok, error } for the UI.

type Args<F> = F extends (...a: infer A) => unknown ? A : never;

export async function registerUser(...a: Args<typeof _registerUser>) {
  return run(() => _registerUser(...a));
}
export async function createStudent(...a: Args<typeof _createStudent>) {
  return run(async () => { await requireRole("ADMIN"); await _createStudent(...a); });
}
export async function updateStudent(...a: Args<typeof _updateStudent>) {
  return run(async () => { await requireRole("ADMIN"); await _updateStudent(...a); revalidatePath(`/admin/students/${a[0]}`); });
}
export async function deleteStudent(...a: Args<typeof _deleteStudent>) {
  return run(() => _deleteStudent(...a));
}
export async function createTeacher(...a: Args<typeof _createTeacher>) {
  return run(async () => { await requireRole("ADMIN"); await _createTeacher(...a); });
}
export async function updateTeacher(...a: Args<typeof _updateTeacher>) {
  return run(async () => { await requireRole("ADMIN"); await _updateTeacher(...a); revalidatePath(`/admin/teachers/${a[0]}`); });
}
export async function deleteTeacher(...a: Args<typeof _deleteTeacher>) {
  return run(() => _deleteTeacher(...a));
}
export async function createClass(...a: Args<typeof _createClass>) {
  return run(async () => { await requireRole("ADMIN"); await _createClass(...a); revalidatePath("/admin"); });
}
export async function assignTeacherToClass(...a: Args<typeof _assignTeacherToClass>) {
  return run(async () => { await requireRole("ADMIN"); await _assignTeacherToClass(...a); revalidatePath("/admin/teachers"); });
}
export async function createSubject(...a: Args<typeof _createSubject>) {
  return run(async () => { await requireRole("ADMIN"); await _createSubject(...a); revalidatePath("/admin/classes"); });
}
export async function saveAttendance(...a: Args<typeof _saveAttendance>) {
  return run(async () => { await _saveAttendance(...a); revalidatePath("/teacher"); revalidatePath("/student", "layout"); revalidatePath("/admin"); });
}
export async function saveGrades(subjectId: string, term: string, scores: Array<{ studentId: string; score: number }>) {
  return run(async () => {
    const session = await requireRole("TEACHER");
    const subject = await db.subject.findUnique({ where: { id: subjectId }, include: { teacher: true } });
    if (!subject) throw new Error("NOT_FOUND");
    const teacher = await db.teacher.findUnique({ where: { userId: session.user.id } });
    const teachesIt = subject.teacherId === teacher?.id || (!subject.teacherId && subject.classId === teacher?.classId);
    if (!teachesIt) throw new Error("You can only grade your own subjects");
    for (const s of scores) await _saveGrade(subjectId, s.studentId, s.score, term);
    revalidatePath("/teacher");
    revalidatePath("/student", "layout");
  });
}
