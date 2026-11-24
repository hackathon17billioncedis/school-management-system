import { db } from "@/lib/db";
import { AddTeacherDialog } from "@/components/admin/add-teacher-dialog";
import { TeacherActions } from "@/components/admin/teacher-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/shell/page-header";
import { initials } from "@/lib/utils";

export const metadata = { title: "Teachers" };

export default async function TeachersPage() {
  const [teachers, classes] = await Promise.all([
    db.teacher.findMany({
      include: {
        user: { select: { email: true } },
        class: { select: { name: true } },
        _count: { select: { subjects: true } },
      },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    }),
    db.class.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Teachers" description="Staff and faculty records." actions={<AddTeacherDialog classes={classes} />} />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Staff ({teachers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          {teachers.length === 0 ? (
            <EmptyState>No teachers yet.</EmptyState>
          ) : (
            <>
              <ul className="divide-y md:hidden">
                {teachers.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-sm font-semibold text-emerald-600">
                      {initials(t.firstName, t.lastName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {t.firstName} {t.lastName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {t.department} · {t.class?.name ?? "No class"}
                      </p>
                    </div>
                    <TeacherActions id={t.id} href={`/admin/teachers/${t.id}`} />
                  </li>
                ))}
              </ul>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="py-3 pr-4 font-medium">Name</th>
                      <th className="py-3 pr-4 font-medium">Email</th>
                      <th className="py-3 pr-4 font-medium">Department</th>
                      <th className="py-3 pr-4 font-medium">Class</th>
                      <th className="hidden py-3 pr-4 font-medium lg:table-cell">Subjects</th>
                      <th className="py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teachers.map((t) => (
                      <tr key={t.id} className="border-b transition last:border-0 hover:bg-muted/40">
                        <td className="py-3 pr-4 font-medium">
                          {t.firstName} {t.lastName}
                        </td>
                        <td className="max-w-[220px] truncate py-3 pr-4 text-muted-foreground">{t.user.email}</td>
                        <td className="py-3 pr-4">{t.department}</td>
                        <td className="py-3 pr-4">{t.class?.name ?? "—"}</td>
                        <td className="hidden py-3 pr-4 lg:table-cell">{t._count.subjects}</td>
                        <td className="py-3 text-right">
                          <TeacherActions id={t.id} href={`/admin/teachers/${t.id}`} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
