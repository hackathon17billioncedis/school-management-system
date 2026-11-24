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
import { Progress } from "@/components/ui/progress";
import {
  CalendarCheck,
  BookOpen,
  Users,
  TrendingUp,
  Award,
  Clock,
  ChevronRight,
  CheckCircle2,
  Star,
  User2,
  ClipboardList,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const session = await auth();
  const student = await db.student.findUnique({
    where: { userId: session!.user.id },
    include: { class: true, user: { select: { email: true } } },
  });

  if (!student) {
    return (
      <div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <User2 className="h-10 w-10 text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold text-foreground mb-2">Student not found</h2>
            <p className="text-sm text-muted-foreground">
              We couldn&apos;t find your student record. Contact an admin to resolve this.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const [attendanceCount, presentCount, grades] = await Promise.all([
    db.attendance.count({ where: { studentId: student.id } }),
    db.attendance.count({ where: { studentId: student.id, status: "PRESENT" } }),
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

  const bySubject = new Map<string, { name: string; pcts: number[]; best: number }>();
  for (const g of grades) {
    const entry = bySubject.get(g.subject.id) ?? { name: g.subject.name, pcts: [], best: 0 };
    entry.pcts.push(g.maxScore ? (g.score / g.maxScore) * 100 : 0);
    entry.best = Math.max(entry.best, g.score);
    bySubject.set(g.subject.id, entry);
  }

  const gradeCards = [...bySubject.values()].map((e) => ({
    name: e.name,
    avg: Math.round(average(e.pcts) ?? 0),
    best: e.best,
    records: e.pcts.length,
  }));

  const stats = [
    {
      label: "Attendance rate",
      value: attendanceRate + "%",
      sub: `${presentCount} of ${attendanceCount} recorded`,
      icon: CalendarCheck,
      color: "bg-blue-500/10 text-blue-600 border-blue-100",
      accent: "text-blue-500",
      href: "/student/attendance",
    },
    {
      label: "Grade average",
      value: gradeAvg ? `${Math.round(gradeAvg)}%` : "—",
      sub: `${grades.length} records`,
      icon: TrendingUp,
      color: "bg-emerald-500/10 text-emerald-600 border-emerald-100",
      accent: "text-emerald-500",
      href: "/student/grades",
    },
    {
      label: "Class",
      value: student.class?.name ?? "Unassigned",
      sub: `Grade ${student.class?.gradeLevel ?? "—"}`,
      icon: BookOpen,
      color: "bg-violet-500/10 text-violet-600 border-violet-100",
      accent: "text-violet-500",
    },
    {
      label: "Grades recorded",
      value: grades.length,
      sub: "Total entries",
      icon: CheckCircle2,
      color: "bg-amber-500/10 text-amber-600 border-amber-100",
      accent: "text-amber-500",
      href: "/student/grades",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-muted/40 pb-6">
        <div className="flex flex-col gap-2 lg:max-w-xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
            My profile
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Track your attendance, review your grades, and see how you&apos;re doing.
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {student.firstName} {student.lastName}
              </span>
              <Badge variant="outline" className="text-xs">
                {student.class?.name ?? "No class"}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/student/attendance" className="px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium shadow-sm hover:bg-primary/90 transition-colors flex items-center gap-2">
            <CalendarCheck className="h-4 w-4" /> Attendance
          </Link>
          <Link href="/student/grades" className="px-4 py-2.5 rounded-lg border border-input bg-background hover:bg-muted transition-colors text-sm font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Grades
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="overflow-hidden transition-transform hover:scale-[1.01]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pr-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <div className={`rounded-xl p-2 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className={`text-3xl font-bold tracking-tight ${stat.accent}`}>
                {stat.value}
              </div>
              {stat.href ? (
                <Link href={stat.href} className="text-xs font-medium text-primary underline-offset-4 hover:underline">
                  View {stat.label.toLowerCase()} →
                </Link>
              ) : (
                <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Personal details */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">Personal details</CardTitle>
              <CardDescription className="text-xs">Student record and contact info</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                <User2 className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {student.firstName} {student.lastName}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {student.user.email}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-muted/40">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Class</span>
                </div>
                <span className="text-sm font-medium text-foreground truncate">
                  {student.class?.name ?? "Unassigned"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Grade</span>
                </div>
                <span className="text-sm font-medium text-foreground">
                  {student.class?.gradeLevel ?? "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Enrollment</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatDate(student.enrollmentDate)}
                </span>
              </div>
            </div>

            <div className="pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Attendance rate</span>
                <span className="text-sm font-semibold text-foreground">{attendanceRate}%</span>
              </div>
              <Progress value={attendanceRate} className="h-2 bg-muted/30" />
            </div>
          </CardContent>
        </Card>

        {/* Grades by subject */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">Subject averages</CardTitle>
              <CardDescription className="text-xs">Average per subject</CardDescription>
            </div>
            <Link href="/student/grades" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              Full detail →
            </Link>
          </CardHeader>
          <CardContent className="pt-0 space-y-2.5">
            {gradeCards.length > 0 ? (
              gradeCards.map((g) => (
                <Link
                  key={g.name}
                  href="/student/grades"
                  className="flex items-center justify-between p-2.5 rounded-lg border border-muted hover:bg-muted/40 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BookOpen className="h-4 w-4 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{g.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Best: {g.best} · {g.records} term{g.records !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{g.avg}%</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </Link>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center p-4 sm:p-6 text-center">
                <BookOpen className="h-8 w-8 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">No grades recorded yet.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent attendance */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">Attendance</CardTitle>
              <CardDescription className="text-xs">Recent days</CardDescription>
            </div>
            <Link href="/student/attendance" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              Full history →
            </Link>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    label: "Present",
                    value: presentCount,
                    icon: CalendarCheck,
                    color: "text-emerald-600",
                    bg: "bg-emerald-100 dark:bg-emerald-500",
                  },
                  {
                    label: "Total",
                    value: attendanceCount,
                    icon: ClipboardList,
                    color: "text-foreground",
                    bg: "bg-muted/60",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-3 p-3 rounded-lg ${item.bg}`}
                  >
                    <div className="h-8 w-8 rounded-full bg-white/50 flex items-center justify-center shrink-0">
                      <item.icon className={`h-4 w-4 ${item.color}`} />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <div className="flex items-center gap-2 mb-1.5">
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-current" />
                  <span className="text-xs font-medium text-foreground">Attendance progress</span>
                </div>
                <Progress value={attendanceRate} className="h-2 bg-muted/30" />
                <p className="text-xs text-muted-foreground mt-1.5">
                  {attendanceRate}% of school days attended
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

