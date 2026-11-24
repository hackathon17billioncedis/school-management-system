import { db } from "@/lib/db";
import { AddStudentDialog } from "@/components/admin/add-student-dialog";
import { StudentActions } from "@/components/admin/student-actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search } from "lucide-react";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  return { title: q ? `Students — ${q}` : "Students" };
}

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const students = await db.student.findMany({
    where: q
      ? {
          OR: [
            { firstName: { contains: q } },
            { lastName: { contains: q } },
            { user: { email: { contains: q } } },
          ],
        }
      : undefined,
    include: { user: true, class: true },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  const classes = await db.class.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground">Manage enrolled students</p>
        </div>
        <AddStudentDialog classes={classes} />
      </div>

      <form method="get" className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input name="q" placeholder="Search by name or email…" className="pl-8" defaultValue={q} />
        </div>
        <button type="submit" className="hidden sm:inline-flex">Search</button>
      </form>

      <Card>
        <CardHeader>
          <CardTitle>Enrolled students ({students.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {students.length === 0 ? (
            <p className="text-sm text-muted-foreground">No students found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Class</th>
                  <th className="py-2 pr-4">Enrolled</th>
                  <th className="py-2 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">
                      {s.firstName} {s.lastName}
                    </td>
                    <td className="py-3 pr-4">{s.user.email}</td>
                    <td className="py-3 pr-4">{s.class?.name ?? "—"}</td>
                    <td className="py-3 pr-4">
                      {s.enrollmentDate?.toLocaleDateString() ?? "—"}
                    </td>
                    <td className="py-3 pr-4 text-right">
                      <StudentActions id={s.id} href={`/admin/students/${s.id}`} />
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
