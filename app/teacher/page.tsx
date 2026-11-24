import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, CalendarClock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TeacherDashboard() {
  const session = await auth();
  const teacher = await db.teacher.findFirst({
    where: { userId: session?.user?.id },
    include: { class: true, subjects: { include: { class: true } } },
  });

  if (!teacher) return <p className="p-6">Teacher not found</p>;

  const totalStudents = teacher.class ? await db.student.count({ where: { classId: teacher.class.id } }) : 0;

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Teacher dashboard</h1>
        <p className="text-muted-foreground">Assigned classes and subjects</p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <Card><CardHeader><CardTitle className="text-sm">Assigned class</CardTitle></CardHeader><CardContent><p className="text-lg font-semibold">{teacher.class?.name ?? "None"}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Department</CardTitle></CardHeader><CardContent><p className="text-lg font-semibold">{teacher.department}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Students</CardTitle></CardHeader><CardContent><p className="text-lg font-semibold">{totalStudents}</p></CardContent></Card>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>My classes</CardTitle></CardHeader>
          <CardContent>
            {teacher.class ? (
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-xs uppercase text-muted-foreground"><th className="py-2 pr-4">Class</th><th className="py-2 pr-4">Grade</th><th className="py-2 pr-4">Students</th></tr></thead>
                <tbody><tr className="border-b"><td className="py-3 pr-4 font-medium">{teacher.class.name}</td><td className="py-3 pr-4">{teacher.class.gradeLevel}</td><td className="py-3 pr-4">{totalStudents}</td></tr></tbody>
              </table>
            ) : <p className="text-sm text-muted-foreground">No class assigned yet.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>My subjects</CardTitle></CardHeader>
          <CardContent>
            {teacher.subjects.length > 0 ? (
              <ul className="text-sm">
                {teacher.subjects.map((s) => (
                  <li key={s.id} className="border-b last:border-0 py-2 flex items-center gap-2">
                    <BookOpen className="h-4 w-4" /> {s.name}
                    <Badge variant="outline">{s.class.name}</Badge>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted-foreground">No subjects assigned yet.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
