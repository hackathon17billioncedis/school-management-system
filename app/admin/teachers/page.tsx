import { db } from "@/lib/db";
import { AddTeacherDialog } from "@/components/admin/add-teacher-dialog";
import { TeacherActions } from "@/components/admin/teacher-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function TeachersPage() {
  const teachers = await db.teacher.findMany({
    include: { user: true, class: true },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  const classes = await db.class.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teachers</h1>
          <p className="text-muted-foreground">Staff and faculty records</p>
        </div>
        <AddTeacherDialog classes={classes} />
      </div>
      <Card>
        <CardHeader><CardTitle>Staff ({teachers.length})</CardTitle></CardHeader>
        <CardContent>
          {teachers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No teachers yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Department</th>
                  <th className="py-2 pr-4">Class</th>
                  <th className="py-2 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t.id} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">
                      {t.firstName} {t.lastName}
                    </td>
                    <td className="py-3 pr-4">{t.user.email}</td>
                    <td className="py-3 pr-4">{t.department}</td>
                    <td className="py-3 pr-4">{t.class?.name ?? "—"}</td>
                    <td className="py-3 pr-4 text-right">
                      <TeacherActions id={t.id} href={`/admin/teachers/${t.id}`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
