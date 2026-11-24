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
  ClipboardList,
  Users,
  School,
  GraduationCap,
  Activity,
  Check,
  Clock,
  Plus,
  BookOpen,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

type StatCard = {
  title: string;
  value: string | number;
  delta?: string;
  icon: React.ElementType;
  color: string;
  description?: string;
  href?: string;
};

export default async function TeacherDashboard() {
  const session = await auth();
  const teacher = await db.teacher.findFirst({
    where: { userId: session?.user?.id },
    include: {
      class: true,
      subjects: { include: { grades: { take: 5, orderBy: { id: "desc" } } } },
    },
  });

  const assignedClasses = teacher ? (teacher.class ? 1 : 0) : 0;
  const assignedSubjects = teacher?.subjects.length ?? 0;

  const [attendanceToday, classesTotal] = await Promise.all([
    db.attendance.count({
      where: { date: new Date() },
    }),
    db.class.count(),
  ]);

  const stats: StatCard[] = [
    {
      title: "Classes assigned",
      value: assignedClasses,
      icon: School,
      color: "bg-blue-500/10 text-blue-600 border-blue-100",
      description: teacher?.class?.name ?? "No class assigned",
    },
    {
      title: "Subjects",
      value: assignedSubjects,
      icon: BookOpen,
      color: "bg-emerald-500/10 text-emerald-600 border-emerald-100",
      description: "Subjects you teach",
    },
    {
      title: "Attendance today",
      value: attendanceToday,
      icon: ClipboardList,
      color: "bg-violet-500/10 text-violet-600 border-violet-100",
      description: "Records marked today",
    },
    {
      title: "Total classes",
      value: classesTotal,
      icon: GraduationCap,
      color: "bg-amber-500/10 text-amber-600 border-amber-100",
      description: "Classes in the school",
    },
  ];

  const recentGrades = teacher
    ? teacher.subjects.flatMap((s) =>
        s.grades.map((g) => ({ ...g, subjectName: s.name }))
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Teacher Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            {teacher ? `${teacher.firstName} ${teacher.lastName}` : "Teacher"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/teacher/attendance" className="px-4 py-2 rounded-md border bg-white text-sm font-medium shadow-sm hover:bg-muted/50 transition-colors">
            Mark Attendance
          </Link>
          <Link href="/teacher/grades" className="px-4 py-2 rounded-md border bg-white text-sm font-medium shadow-sm hover:bg-muted/50 transition-colors">
            Enter Grades
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`rounded-lg p-2 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {stat.description && (
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>My subjects</CardTitle>
          </CardHeader>
          <CardContent>
            {teacher?.subjects.length ? (
              <div className="space-y-3">
                {teacher.subjects.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border border-muted bg-white">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {teacher.class?.name ?? "Unassigned class"}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium border border-muted px-2 py-0.5 rounded-md">
                      {s.classId ? "Assigned" : "Unassigned"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No subjects assigned yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent grade entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentGrades.length > 0 ? (
                recentGrades.map((g) => (
                  <div key={g.id} className="flex items-center justify-between p-3 border-b last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {g.subjectName} — {g.term}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        Score {g.score} / {g.maxScore}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {Math.round((g.score / g.maxScore) * 100)}%
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No grades entered yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/teacher/attendance">
              <div className="flex items-center gap-3 p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
                <Plus className="h-5 w-5 text-primary" />
                <span className="flex-1 font-medium">Mark class attendance</span>
                <Check className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
            <Link href="/teacher/grades">
              <div className="flex items-center gap-3 p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
                <ClipboardList className="h-5 w-5 text-emerald-600" />
                <span className="flex-1 font-medium">Enter subject grades</span>
                <Check className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
