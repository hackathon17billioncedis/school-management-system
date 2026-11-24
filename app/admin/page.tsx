import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminDashboard() {
  const [students, teachers, classes, attendance, present, enrollment] = await Promise.all([
    db.student.count(),
    db.teacher.count(),
    db.class.count(),
    db.attendance.count(),
    db.attendance.count({ where: { status: "PRESENT" } }),
    db.student.aggregate({
      _count: { id: true },
    }),
  ]);

  const attendanceRate = attendance ? Math.round((present / attendance) * 100) : 0;

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Admin dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your school — students, teachers, classes and attendance
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total students", value: students, icon: "Users", color: "from-blue-500 to-indigo-500" },
          { label: "Total teachers", value: teachers, icon: "School", color: "from-emerald-500 to-teal-500" },
          { label: "Total classes", value: classes, icon: "BookOpen", color: "from-violet-500 to-purple-500" },
          { label: "Attendance rate", value: `${attendanceRate}%`, icon: "ClipboardCheck", color: "from-amber-500 to-orange-500" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
            </div>
            <p className="mt-2 text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
