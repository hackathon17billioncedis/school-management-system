import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, average } from "@/lib/utils";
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
  Users,
  School,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Activity,
  Mail,
  Calendar,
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

export default async function StudentDashboard() {
  const session = await auth();
  const student = await db.student.findFirst({
    where: { userId: session?.user?.id },
    include: { class: true, user: { select: { email: true } } },
  });

  if (!student) return <p className="p-6">Student not found</p>;

  const [attendanceCount, presentCount, grades] = await Promise.all([
    db.attendance.count({ where: { studentId: student.id } }),
    db.attendance.count({
      where: { studentId: student.id, status: "PRESENT" },
    }),
    db.grade.findMany({
      where: { studentId: student.id },
      include: { subject: true },
      orderBy: [{ subject: { name: "asc" } }, { term: "asc" }],
    }),
  ]);

  const attendanceRate = attendanceCount
    ? Math.round((presentCount / attendanceCount) * 100)
    : 0;
  const gradeAvg = average(
    grades.map((g) => (g.maxScore ? (g.score / g.maxScore) * 100 : 0))
  );

  const stats: StatCard[] = [
    {
      title: "Attendance rate",
      value: `${attendanceRate}%`,
      delta: `${presentCount} / ${attendanceCount} days`,
      icon: ClipboardList,
      color: "bg-blue-500/10 text-blue-600 border-blue-100",
      description: "Days present vs recorded",
    },
    {
      title: "Grade average",
      value: gradeAvg ? `${Math.round(gradeAvg)}%` : "—",
      icon: BookOpen,
      color: "bg-emerald-500/10 text-emerald-600 border-emerald-100",
      description: "Across all subjects & terms",
      href: "/student/grades",
    },
    {
      title: "Class",
      value: student.class?.name ?? "Unassigned",
      delta: `Grade ${student.class?.gradeLevel ?? "—"}`,
      icon: School,
      color: "bg-violet-500/10 text-violet-600 border-violet-100",
    },
    {
      title: "Total grades",
      value: grades.length,
      icon: GraduationCap,
      color: "bg-amber-500/10 text-amber-600 border-amber-100",
      description: "Records entered this year",
      href: "/student/grades",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
          <p className="text-muted-foreground text-sm">
            {student.firstName} {student.lastName} • {student.class?.name ?? "Unassigned"}
          </p>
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
              {stat.delta && (
                <p className="text-xs text-muted-foreground">{stat.delta}</p>
              )}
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
            <div className="flex flex-col gap-1">
              <CardTitle>Personal details</CardTitle>
              <CardDescription className="text-xs">
                Student record and contact info
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">
                  {student.firstName} {student.lastName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {student.user.email}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Class</span>
                <span className="font-medium">{student.class?.name ?? "Unassigned"}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Grade level</span>
                <span className="font-medium">
                  {student.class?.gradeLevel ?? "—"}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Enrollment date</span>
                <span className="font-medium">
                  {formatDate(student.enrollmentDate)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Student ID</span>
                <span className="font-medium text-xs">{student.id.slice(-6)}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Link href="/student/attendance" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              View attendance history →
            </Link>
          </CardFooter>
        </Card>

        <Card className="col-span-2 md:col-span-1">
          <CardHeader>
            <CardTitle>Recent grades</CardTitle>
          </CardHeader>
          <CardContent>
            {grades.length > 0 ? (
              <div className="space-y-3">
                {grades.slice(0, 5).map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between p-2 border-b last:border-0"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {g.subject.name} — {g.term}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {g.score} / {g.maxScore}
                      </p>
                    </div>
                    <Badge
                      variant={
                        g.score >= g.maxScore * 0.7
                          ? "default"
                          : "destructive"
                      }
                      className="text-xs"
                    >
                      {Math.round((g.score / g.maxScore) * 100)}%
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No grades recorded yet.
              </p>
            )}
          </CardContent>
          <CardFooter className="flex justify-end">
            <Link href="/student/grades" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              View all grades →
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
