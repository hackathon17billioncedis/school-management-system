import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  if (!session?.user?.role) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [totalStudents, totalTeachers, totalClasses, attendance, present] = await Promise.all([
    db.student.count(),
    db.teacher.count(),
    db.class.count(),
    db.attendance.count(),
    db.attendance.count({ where: { status: "PRESENT" } }),
  ]);

  return NextResponse.json({
    role: session.user.role,
    stats: {
      totalStudents,
      totalTeachers,
      totalClasses,
      attendanceRate: attendance ? Math.round((present / attendance) * 100) : 0,
    },
  });
}
