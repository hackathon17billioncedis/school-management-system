import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ClipboardList,
  Table as TableIcon,
  Activity,
} from "lucide-react";
export const dynamic = "force-dynamic";

const STATUS_CONFIG: Record<string, { label: string; variant: string }> = {
  PRESENT: { label: "Present", variant: "default" },
  ABSENT: { label: "Absent", variant: "destructive" },
  LATE: { label: "Late", variant: "outline" },
  EXCUSED: { label: "Excused", variant: "secondary" },
};

export default async function StudentAttendancePage() {
  const session = await auth();
  const student = await db.student.findUnique({
    where: { userId: session!.user.id },
    select: { id: true, firstName: true, lastName: true },
  });
  if (!student) return <p className="p-4 sm:p-6">Student not found</p>;

  const records = await db.attendance.findMany({
    where: { studentId: student.id },
    orderBy: { date: "desc" },
    take: 50,
  });

  const total = records.length;
  const present = records.filter((r) => r.status === "PRESENT").length;
  const rate = total ? Math.round((present / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Attendance</h1>
          <p className="text-muted-foreground text-sm">
            Attendance history for {student.firstName} {student.lastName}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Attendance rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{rate}%</div>
            <p className="text-xs text-muted-foreground">{present} of {total} days present</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total}</div>
            <p className="text-xs text-muted-foreground">Days tracked</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Present</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{present}</div>
            <p className="text-xs text-muted-foreground">Days present</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Absent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total - present}</div>
            <p className="text-xs text-muted-foreground">Days absent</p>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Attendance history</CardTitle>
          <CardDescription>Most recent records first.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-40">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.length > 0 ? (
                  records.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">
                        {formatDate(r.date)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={(STATUS_CONFIG[r.status]?.variant ?? "secondary") as "default" | "destructive" | "outline" | "secondary"}>
                          {STATUS_CONFIG[r.status]?.label ?? r.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center text-muted-foreground py-4">
                      No attendance records yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

