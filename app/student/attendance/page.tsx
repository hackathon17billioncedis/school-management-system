import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { History } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentAttendancePage() {
  const session = await auth();
  const student = await db.student.findFirst({
    where: { userId: session?.user?.id },
    select: { id: true },
  });
  if (!student) return <p className="p-6">Student not found</p>;

  const attendance = await db.attendance.findMany({
    where: { studentId: student.id },
    orderBy: { date: "desc" },
  });

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My attendance history</h1>
        <p className="text-muted-foreground">All your recorded attendance</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Attendance</CardTitle></CardHeader>
        <CardContent>
          {attendance.length === 0 ? (
            <p className="text-sm text-muted-foreground">No attendance records yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-4">Date</th><th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a) => (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="py-3 pr-4">{formatDate(a.date)}</td>
                    <td className="py-3 pr-4"><Badge variant="outline">{a.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
