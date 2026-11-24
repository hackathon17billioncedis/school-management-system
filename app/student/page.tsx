import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { User2, GraduationCap, School } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const session = await auth();
  const student = await db.student.findFirst({
    where: { userId: session?.user?.id },
    include: { class: true, user: { select: { email: true } } },
  });

  if (!student) return <p className="p-6">Student not found</p>;

  const attendanceCount = await db.attendance.count({ where: { studentId: student.id } });
  const presentCount = await db.attendance.count({ where: { studentId: student.id, status: "PRESENT" } });
  const attendanceRate = attendanceCount ? Math.round((presentCount / attendanceCount) * 100) : 0;

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">My profile</h1>
        <p className="text-muted-foreground">Your student details</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card><CardHeader><CardTitle className="text-sm">Name</CardTitle></CardHeader><CardContent><p className="text-lg font-semibold">{student.firstName} {student.lastName}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Class</CardTitle></CardHeader><CardContent><p className="text-lg font-semibold">{student.class?.name ?? "—"}</p><p className="text-sm text-muted-foreground">Grade {student.class?.gradeLevel}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Enrollment date</CardTitle></CardHeader><CardContent><p className="text-lg font-semibold">{formatDate(student.enrollmentDate)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Email</CardTitle></CardHeader><CardContent><p className="text-lg font-semibold">{student.user.email}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Attendance rate</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{attendanceRate}%</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b"><td className="py-2 font-medium">Total attendance records</td><td className="py-2 text-right">{attendanceCount}</td></tr>
              <tr><td className="py-2 font-medium">Present</td><td className="py-2 text-right">{presentCount}</td></tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
