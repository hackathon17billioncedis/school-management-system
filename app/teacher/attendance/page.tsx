import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AttendanceForm } from "@/components/teacher/attendance-form";

export const dynamic = "force-dynamic";

export default async function TeacherAttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ classId?: string; date?: string }>;
}) {
  const { classId, date } = await searchParams;
  const session = await auth();
  const teacher = await db.teacher.findFirst({ where: { userId: session?.user?.id } });
  const classes = await db.class.findMany({ orderBy: { name: "asc" } });

  const students = classId
    ? await db.student.findMany({ where: { classId }, orderBy: { lastName: "asc" } })
    : [];

  const existing = classId && date
    ? await db.attendance.findMany({
        where: {
          studentId: { in: students.map((s) => s.id) },
          date: new Date(date),
        },
      })
    : [];

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
        <p className="text-muted-foreground">Mark attendance for each student in a class</p>
      </div>
      <AttendanceForm
        classId={classId ?? ""}
        date={date ?? ""}
        classes={classes.map((c) => ({ id: c.id, name: c.name }))}
        students={students.map((s) => ({ id: s.id, firstName: s.firstName, lastName: s.lastName }))}
        existing={existing.map((a) => ({ studentId: a.studentId, status: a.status }))}
      />
      {classId && (
        <Card>
          <CardHeader><CardTitle>Attendance saved this date</CardTitle></CardHeader>
          <CardContent>
            {existing.length === 0 ? (
              <p className="text-sm text-muted-foreground">No records yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                    <th className="py-2 pr-4">Student</th><th className="py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {existing.map((a, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-3 pr-4">
                        {students.find((s) => s.id === a.studentId)?.firstName}{" "}
                        {students.find((s) => s.id === a.studentId)?.lastName}
                      </td>
                      <td className="py-3 pr-4">{a.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
