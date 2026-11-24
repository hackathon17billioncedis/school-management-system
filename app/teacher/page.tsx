import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayUTC, formatDate } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import {
  School,
  BookOpen,
  Users,
  User2,
  GraduationCap,
  ClipboardList,
  ChevronRight,
  ArrowUp,
  ShieldCheck,
  StickyNote,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

const STAT_ICON_COLORS: Record<string, string> = {
  classes: "bg-blue-50 text-blue-600 border-blue-100",
  subjects: "bg-emerald-50 text-emerald-600 border-emerald-100",
  grades: "bg-violet-50 text-violet-600 border-violet-100",
  attendance: "bg-amber-50 text-amber-600 border-amber-100",
};

type StatCard = {
  title: string;
  value: string | number;
  delta: string;
  icon: React.ElementType;
  color: string;
  description?: string;
};

const TEACHER_QUICK_ACTIONS: Array<{
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
  href: string;
}> = [
  {
    label: "Mark attendance",
    description: "Update daily attendance",
    icon: ClipboardList,
    color: "text-blue-600 dark:text-blue-400",
    href: "/teacher/attendance",
  },
  {
    label: "Enter grades",
    description: "Record scores for subjects",
    icon: BookOpen,
    color: "text-violet-600 dark:text-violet-400",
    href: "/teacher/grades",
  },
  {
    label: "View attendance records",
    description: "Review past attendance data",
    icon: User2,
    color: "text-emerald-600 dark:text-emerald-400",
    href: "/teacher/attendance",
  },
  {
    label: "Check grades",
    description: "Review any recorded grades",
    icon: GraduationCap,
    color: "text-amber-600 dark:text-amber-400",
    href: "/teacher/grades",
  },
] as const;

export default async function TeacherDashboard() {
  const session = await auth();
  const teacher = await db.teacher.findUnique({
    where: { userId: session!.user.id },
    include: {
      class: true,
      subjects: { orderBy: [{ name: "asc" }] },
    },
  });

  const subjectIds = teacher?.subjects.map((s) => s.id) ?? [];
  const [attendanceToday, gradesTotal, recentGrades] = await Promise.all([
    teacher?.classId
      ? db.attendance.count({ where: { date: dayUTC(), student: { classId: teacher.classId } } })
      : Promise.resolve(0),
    db.grade.count({ where: { subjectId: { in: subjectIds } } }),
    db.grade.findMany({
      where: { subjectId: { in: subjectIds } },
      orderBy: { id: "desc" },
      take: 8,
      include: { subject: { select: { name: true } } },
    }),
  ]);

  const hasClass = teacher?.class?.id ? true : false;

  const stats: StatCard[] = [
    {
      title: "Classes assigned",
      value: hasClass ? 1 : 0,
      delta: hasClass ? `${teacher?.class?.name ?? "No class"}` : "Assign me in Admin",
      icon: School,
      color: STAT_ICON_COLORS.classes,
      description: "This is your primary class",
    },
    {
      title: "Assigned subjects",
      value: teacher?.subjects.length ?? 0,
      delta: teacher?.subjects.length ? "Managed by this teacher" : "",
      icon: BookOpen,
      color: STAT_ICON_COLORS.subjects,
    },
    {
      title: "Attendance today",
      value: attendanceToday,
      delta: attendanceToday > 0 ? `${attendanceToday} recorded` : "No records yet",
      icon: ClipboardList,
      color: STAT_ICON_COLORS.attendance,
    },
    {
      title: "Grades entered",
      value: gradesTotal,
      delta: gradesTotal > 0 ? "Across your subjects" : "None yet",
      icon: GraduationCap,
      color: STAT_ICON_COLORS.grades,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-muted/40 pb-6">
        <div className="flex flex-col gap-2 lg:max-w-xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
            Teacher workspace
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Manage attendance, enter grades, and monitor your students. Here&rsquo;s what&rsquo;s on the plate today.
          </p>
          {teacher && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">
                {teacher.firstName} {teacher.lastName}
              </span>
              <Badge variant="outline" className="text-xs">
                {teacher.class?.name ?? "No class assigned"}
              </Badge>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/teacher/attendance" className="px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium shadow-sm hover:bg-primary/90 transition-colors flex items-center gap-2">
            <ClipboardList className="h-4 w-4" /> Mark attendance
          </Link>
          <Link href="/teacher/grades" className="px-4 py-2.5 rounded-lg border border-input bg-background hover:bg-muted transition-colors text-sm font-medium flex items-center gap-2">
            <GraduationCap className="h-4 w-4" /> Enter grades
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pr-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`rounded-xl p-2 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold tracking-tight text-foreground mb-1 sm:text-3xl">
                {stat.value}
              </div>
              {stat.delta && (
                <p className="text-xs font-medium text-muted-foreground">{stat.delta}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Assigned classes */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">My classes</CardTitle>
              <CardDescription className="text-xs">Classes assigned to you</CardDescription>
            </div>
            {teacher?.class && <Link href="/teacher/attendance" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              Mark attendance
            </Link>}
          </CardHeader>
          <CardContent className="pt-0">
            {teacher?.class ? (
              <div className="flex items-center gap-3 p-3 rounded-lg border border-muted bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                  <School className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{teacher.class.name}</p>
                  <p className="text-xs text-muted-foreground">Grade {teacher.class.gradeLevel}</p>
                </div>
                <Badge variant="outline" className="text-xs">Assigned</Badge>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-input">
                <ShieldCheck className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  No class assigned yet. Reach out to Admin to request one.
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subjects */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">My subjects</CardTitle>
              <CardDescription className="text-xs">Subjects you teach this term</CardDescription>
            </div>
            <Link href="/teacher/grades" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              Enter grades
            </Link>
          </CardHeader>
          <CardContent className="pt-0 space-y-2">
            {teacher && teacher.subjects.length > 0 ? (
              teacher.subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="flex items-center justify-between p-2 rounded-lg border border-muted hover:bg-muted/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BookOpen className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-sm font-medium text-foreground truncate">{subject.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {subject.classId ? "Active" : "Unassigned"}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-input">
                <BookOpen className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  No subjects assigned yet.
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent grades */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">Recent grades</CardTitle>
              <CardDescription className="text-xs">Latest score entries</CardDescription>
            </div>
            <Link href="/teacher/grades" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              Enter grades →
            </Link>
          </CardHeader>
          <CardContent className="pt-0 space-y-2.5">
            {recentGrades.length > 0 ? (
              recentGrades.map((g) => {
                const pct = Math.round((g.score / g.maxScore) * 100);
                const text = pct >= 70
                  ? { color: "text-emerald-600", pctColor: "text-emerald-500", bg: "bg-emerald-500" }
                  : pct >= 50
                    ? { color: "text-amber-600", pctColor: "text-amber-500", bg: "bg-amber-500" }
                    : { color: "text-rose-600", pctColor: "text-rose-500", bg: "bg-rose-500" };
                return (
                  <div key={g.id} className="flex items-center justify-between gap-3 p-2 rounded-lg border border-muted">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {g.subject.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        Score: {g.score} / {g.maxScore}
                      </p>
                    </div>
                    <Badge variant="outline" className={`text-xs ${text.color}`}>
                      {pct}%
                    </Badge>
                  </div>
                );
              })
            ) : (
              <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-input">
                <GraduationCap className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  No grades entered yet.
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-sm font-semibold">Quick actions</CardTitle>
            <CardDescription className="text-xs">One-click to your most-used tasks</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TEACHER_QUICK_ACTIONS.map((action) => (
              <Link key={action.label} href={action.href} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-muted/40 hover:bg-muted/70 transition-colors group text-center">
                <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm">
                  <action.icon className={`h-5 w-5 ${action.color}`} />
                </div>
                <span className="text-sm font-medium text-foreground">{action.label}</span>
                <span className="text-xs text-muted-foreground">{action.description}</span>
                <ArrowUp className="h-3 w-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
