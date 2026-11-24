"use client";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveAttendance } from "@/lib/actions";
import { formatDate } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import {
  ClipboardList,
  Loader2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const dynamic = "force-dynamic";
"use client";

const STATUSES = ["PRESENT", "ABSENT", "LATE", "EXCUSED"] as const;
const STATUS_LABEL: Record<string, string> = {
  PRESENT: "Present",
  ABSENT: "Absent",
  LATE: "Late",
  EXCUSED: "Excused",
};
const STATUS_COLOR: Record<string, string> = {
  PRESENT: "bg-emerald-100 text-emerald-700 border-emerald-200",
  ABSENT: "bg-rose-100 text-rose-700 border-rose-200",
  LATE: "bg-amber-100 text-amber-700 border-amber-200",
  EXCUSED: "bg-blue-100 text-blue-700 border-blue-200",
};

export default async function TeacherAttendancePage() {
  const session = await auth();
  const teacher = await db.teacher.findFirst({
    where: { userId: session?.user?.id },
    include: {
      class: { include: { students: { include: { user: true }, orderBy: [{ firstName: "asc" }] } } },
    },
  });

  const existing = await db.attendance.findMany({
    where: { date: new Date() },
    select: { studentId: true, status: true },
  });
  const existingByStudent = Object.fromEntries(
    existing.map((e) => [e.studentId, e.status])
  );

  if (!teacher?.class?.students) {
    return (
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>No class assigned</CardTitle>
            <CardDescription>You are not assigned to a class, so attendance cannot be marked.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const students = teacher.class.students;
  const classId = teacher.class.id;
  const [statusMap, setStatusMap] = useState<Record<string, string>>(existingByStudent);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const records = students.map((s) => ({
        studentId: s.id,
        status: (statusMap[s.id] || "PRESENT") as "PRESENT" | "ABSENT" | "LATE" | "EXCUSED",
      }));
      await saveAttendance(classId, new Date().toISOString().split("T")[0], records);
      toast.success("Attendance saved");
    } catch (err) {
      toast.error(String((err as Error)?.message ?? "Failed to save"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mark Attendance</h1>
          <p className="text-muted-foreground text-sm">
            {teacher.class.name} • {formatDate(new Date())}
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Today's attendance</CardTitle>
            <CardDescription>
              Mark each student as Present, Absent, Late, or Excused.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Student</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="text-center w-64">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">
                        {s.firstName} {s.lastName}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {s.user.email}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center gap-2 justify-center">
                          {STATUSES.map((st) => {
                            const selected = statusMap[s.id] === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => setStatusMap({ ...statusMap, [s.id]: st })}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                                  selected
                                    ? STATUS_COLOR[st].replace("border-", "ring-2 ring-") + " text-" + (STATUS_COLOR[st].includes("emerald") ? "emerald-700" : STATUS_COLOR[st].includes("rose") ? "rose-700" : STATUS_COLOR[st].includes("amber") ? "amber-700" : "blue-700")
                                    : "bg-transparent text-muted-foreground hover:bg-muted/50"
                                }`}
                              >
                                {STATUS_LABEL[st]}
                              </button>
                            );
                          })}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium shadow-sm disabled:opacity-60 hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <ClipboardList className="h-4 w-4" /> Save attendance
                </>
              )}
            </button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
