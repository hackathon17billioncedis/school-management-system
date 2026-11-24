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
  Users,
  School,
  BookOpen,
  ClipboardList,
  Activity,
  GraduationCap,
  UserPlus,
  Mail,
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

export default async function AdminDashboard() {
  const session = await auth();
  const [students, teachers, classes, attendance, present] = await Promise.all([
    db.student.count(),
    db.teacher.count(),
    db.class.count(),
    db.attendance.count(),
    db.attendance.count({ where: { status: "PRESENT" } }),
  ]);
  const recentStudents = await db.student.findMany({
    take: 5,
    orderBy: { enrollmentDate: "desc" },
    include: { class: true, user: { select: { email: true } } },
  });

  const attendanceRate = attendance ? Math.round((present / attendance) * 100) : 0;

  const stats: StatCard[] = [
    {
      title: "Total students",
      value: students,
      icon: Users,
      color: "bg-blue-500/10 text-blue-600 border-blue-100",
      description: "Enrolled across all classes",
    },
    {
      title: "Total teachers",
      value: teachers,
      icon: School,
      color: "bg-emerald-500/10 text-emerald-600 border-emerald-100",
      description: "Active faculty members",
    },
    {
      title: "Classes",
      value: classes,
      icon: BookOpen,
      color: "bg-violet-500/10 text-violet-600 border-violet-100",
      description: "Academic classes in session",
    },
    {
      title: "Attendance rate",
      value: `${attendanceRate}%`,
      icon: ClipboardList,
      color: "bg-amber-500/10 text-amber-600 border-amber-100",
      description: `${present} of ${attendance} records present`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            School overview for {formatDate(new Date())}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/students" className="px-4 py-2 rounded-md border bg-white text-sm font-medium shadow-sm hover:bg-muted/50 transition-colors">
            Manage Students
          </Link>
          <Link href="/admin/teachers" className="px-4 py-2 rounded-md border bg-white text-sm font-medium shadow-sm hover:bg-muted/50 transition-colors">
            Manage Teachers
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
              {stat.delta && <p className="text-xs text-muted-foreground">{stat.delta}</p>}
              {stat.description && (
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2 md:col-span-1">
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/admin/students">
              <div className="flex items-center justify-between p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <UserPlus className="h-5 w-5 text-primary" />
                  <span className="font-medium">Register new student</span>
                </div>
                <Mail className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
            <Link href="/admin/teachers">
              <div className="flex items-center justify-between p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <UserPlus className="h-5 w-5 text-emerald-600" />
                  <span className="font-medium">Add a teacher</span>
                </div>
                <Mail className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
            <Link href="/admin/classes">
              <div className="flex items-center justify-between p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-violet-600" />
                  <span className="font-medium">Manage classes</span>
                </div>
              </div>
            </Link>
            <Link href="/admin/subjects">
              <div className="flex items-center justify-between p-3 rounded-lg border border-muted hover:bg-muted/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-5 w-5 text-amber-600" />
                  <span className="font-medium">Manage subjects</span>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent enrollments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentStudents.length > 0 ? (
                recentStudents.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 py-2 border-b last:border-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted/50">
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{s.firstName} {s.lastName}</p>
                      <p className="text-xs text-muted-foreground">{s.user.email}</p>
                    </div>
                    <span className="text-xs font-medium border border-muted px-2 py-0.5 rounded-md">
                      {s.class?.name ?? "Unassigned"}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No enrollments yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
