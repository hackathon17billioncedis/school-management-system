import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayUTC, formatDateISO } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/shell/page-header";
import { AttendanceForm } from "@/components/teacher/attendance-form";

export default async function TeacherAttendancePage({ searchParams }: { searchParams: { date?: string } }) {
  const session = await auth();
  const teacher = await db.teacher.findUnique({
    where: { userId: session!.user.id },
    include: {
      class: {
        include: {
          students: {
            select: { id: true, firstName: true, lastName: true },
            orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
          },
        },
      },
    },
  });

  if (!teacher?.class) {
    return (
      <div className="space-y-6">
        <PageHeader title="Attendance" />
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            You haven&apos;t been assigned a class yet. Ask an administrator to assign you one.
          </CardContent>
        </Card>
      </div>
    );
  }

  const valid = searchParams.date && /^\d{4}-\d{2}-\d{2}$/.test(searchParams.date);
  const date = valid ? searchParams.date! : formatDateISO(dayUTC());
  const existing = await db.attendance.findMany({
    where: { date: dayUTC(date), studentId: { in: teacher.class.students.map((s) => s.id) } },
    select: { studentId: true, status: true },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" description={`Class ${teacher.class.name} · ${teacher.class.students.length} students`} />
      <AttendanceForm
        key={date}
        classId={teacher.class.id}
        date={date}
        students={teacher.class.students}
        existing={existing}
      />
    </div>
  );
}
