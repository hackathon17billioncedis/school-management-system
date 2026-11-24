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
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Users,
  School,
  BookOpen,
  ClipboardList,
  Activity,
  GraduationCap,
  Mail,
  Clock,
  ChevronRight,
  UserPlus,
  Banknote,
} from "lucide-react";
import Link from "next/link";

const STATS_META: Array<{
  title: string;
  icon: React.ElementType;
  color: string;
  description: string;
  href?: string;
}> = [
  {
    title: "Total students",
    icon: Users,
    color: "bg-blue-500/10 text-blue-600 border-blue-100",
    description: "Enrolled across all classes",
    href: "/admin/students",
  },
  {
    title: "Total teachers",
    icon: School,
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-100",
    description: "Active faculty members",
    href: "/admin/teachers",
  },
  {
    title: "Classes",
    icon: BookOpen,
    color: "bg-violet-500/10 text-violet-600 border-violet-100",
    description: "Academic classes in session",
    href: "/admin/classes",
  },
  {
    title: "Attendance rate",
    icon: ClipboardList,
    color: "bg-amber-500/10 text-amber-600 border-amber-100",
    description: "School-wide daily average",
  },
];

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const session = await auth();
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  const [students, teachers, classes, attendance, present, studentsY, teachersY] =
    await Promise.all([
      db.student.count(),
      db.teacher.count(),
      db.class.count(),
      db.attendance.count({ where: { date: dayUTC() } }),
      db.attendance.count({ where: { date: dayUTC(), status: "PRESENT" } }),
      db.student.count({ where: { enrollmentDate: { lt: yesterday } } }),
      db.teacher.count({ where: { user: { createdAt: { lt: yesterday } } } }),
    ]);
  const recentStudents = await db.student.findMany({
    take: 6,
    orderBy: { enrollmentDate: "desc" },
    include: { class: true, user: { select: { email: true } } },
  });
  const [gradeCount, gradeTerms] = await Promise.all([
    db.grade.count(),
    db.grade.findMany({ distinct: ["term"], select: { term: true } }),
  ]);
  const newest = recentStudents[0];
  const attendanceRate = attendance ? Math.round((present / attendance) * 100) : 0;
  const deltaSign = (a: number, b: number) => (a >= b ? `+${a - b}` : `-${b - a}`);

  const values: Record<string, string | number> = {
    "Total students": students,
    "Total teachers": teachers,
    Classes: classes,
    "Attendance rate": `${attendanceRate}%`,
  };
  const deltas: Record<string, string> = {
    "Total students": `${deltaSign(students, studentsY)} new`,
    "Total teachers": `${deltaSign(teachers, teachersY)} new`,
    Classes: `${classes} active`,
    "Attendance rate": `${present}/${attendance} present`,
  };

  return (
    <div className="space-y-8">
      {/* Hero header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-muted/40 pb-6">
        <div className="flex flex-col gap-2 lg:max-w-xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
            School overview
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Welcome back,{session?.user?.name ? ` ${session.user.name.split("@")[0]}` : ""}.
            Here&rsquo;s what&rsquo;s happening across your school today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/students" className="px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium shadow-sm hover:bg-primary/90 transition-colors flex items-center gap-2">
            <UserPlus className="h-4 w-4" /> New student
          </Link>
          <Link href="/admin/classes" className="px-4 py-2.5 rounded-lg border border-input bg-background hover:bg-muted transition-colors text-sm font-medium flex items-center gap-2">
            <School className="h-4 w-4" /> Classes
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {STATS_META.map((stat) => (
          <Card key={stat.title} className="overflow-hidden relative">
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
                {values[stat.title]}
              </div>
              {deltas[stat.title] && (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {deltas[stat.title]}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                {stat.description}
              </p>
            </CardContent>
            {stat.href && (
              <CardFooter className="border-t border-muted/40">
                <Link href={stat.href} className="text-xs font-medium text-primary underline-offset-4 hover:underline group flex items-center gap-1">
                  View details <ChevronRight className="h-3 w-3" />
                </Link>
              </CardFooter>
            )}
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Recent enrollments */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">Recent enrollments</CardTitle>
              <CardDescription className="text-xs">New students added this month</CardDescription>
            </div>
            <Link href="/admin/students" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              All students
            </Link>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">Student</TableHead>
                    <TableHead className="text-left">Email</TableHead>
                    <TableHead className="w-32">Class</TableHead>
                    <TableHead className="w-20 text-right">Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentStudents.length > 0 ? (
                    recentStudents.map((s) => (
                      <TableRow key={s.id} className="hover:bg-muted/40 transition-colors">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                              <Users className="h-3.5 w-3.5 text-muted-foreground" />
                            </div>
                            <span>{s.firstName} {s.lastName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {s.user.email}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          <Badge variant="outline" className="text-xs">
                            {s.class?.name ?? "Unassigned"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground text-right">
                          {formatDate(s.enrollmentDate)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No recent enrollments.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">Quick actions</CardTitle>
              <CardDescription className="text-xs">Common admin tasks</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/admin/students" className="flex items-center justify-between p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Register student</p>
                  <p className="text-xs text-muted-foreground">Add a new enrollee</p>
                </div>
              </div>
              <Mail className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link href="/admin/teachers" className="flex items-center justify-between p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                  <School className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Add teacher</p>
                  <p className="text-xs text-muted-foreground">New faculty member</p>
                </div>
              </div>
              <Mail className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link href="/admin/classes" className="flex items-center justify-between p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center group-hover:bg-violet-100 transition-colors">
                  <BookOpen className="h-4 w-4 text-violet-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Manage classes</p>
                  <p className="text-xs text-muted-foreground">Create &amp; assign</p>
                </div>
              </div>
            </Link>
            <Link href="/admin/subjects" className="flex items-center justify-between p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-amber-50 flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                  <GraduationCap className="h-4 w-4 text-amber-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Manage subjects</p>
                  <p className="text-xs text-muted-foreground">Curriculum setup</p>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>

        {/* Activity feed */}
        <Card className="overflow-hidden md:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold">Activity</CardTitle>
              <CardDescription className="text-xs">Latest updates across the school</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <ClipboardList className="h-4 w-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">Attendance recorded</p>
                  <p className="text-xs text-muted-foreground">
                    {attendance} record{attendance === 1 ? "" : "s"} marked for {formatDate(new Date())}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">New student enrolled</p>
                  <p className="text-xs text-muted-foreground">
                    {newest ? `${newest.firstName} ${newest.lastName} joined ${newest.class?.name ?? "the school"}` : "No students yet"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                  <Banknote className="h-4 w-4 text-violet-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">Grades entered</p>
                  <p className="text-xs text-muted-foreground">
                    {gradeCount} record{gradeCount === 1 ? "" : "s"} across {gradeTerms.length} term{gradeTerms.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

