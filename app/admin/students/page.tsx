import { db } from "@/lib/db";
import { AddStudentDialog } from "@/components/admin/add-student-dialog";
import { StudentActions } from "@/components/admin/student-actions";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/shell/page-header";
import { formatDate, initials } from "@/lib/utils";
import { Search } from "lucide-react";

export const metadata = { title: "Students" };

export default async function StudentsPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim() || "";
  const [students, classes] = await Promise.all([
    db.student.findMany({
      where: q
        ? {
            OR: [
              { firstName: { contains: q, mode: "insensitive" } },
              { lastName: { contains: q, mode: "insensitive" } },
              { user: { email: { contains: q, mode: "insensitive" } } },
            ],
          }
        : undefined,
      include: { user: { select: { email: true } }, class: { select: { name: true } } },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    }),
    db.class.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        description="Everyone enrolled at the school."
        actions={<AddStudentDialog classes={classes} />}
      />

      <form method="get" className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input name="q" type="search" placeholder="Search by name or email…" className="h-11 bg-background pl-10" defaultValue={q} />
      </form>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {q ? `Results for “${q}”` : "Enrolled students"} ({students.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          {students.length === 0 ? (
            <EmptyState>No students found.</EmptyState>
          ) : (
            <>
              {/* Phones: stacked rows */}
              <ul className="divide-y md:hidden">
                {students.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {initials(s.firstName, s.lastName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {s.firstName} {s.lastName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {s.class?.name ?? "No class"} · {s.user.email}
                      </p>
                    </div>
                    <StudentActions id={s.id} href={`/admin/students/${s.id}`} />
                  </li>
                ))}
              </ul>
              {/* Tablets and up: table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="py-3 pr-4 font-medium">Name</th>
                      <th className="py-3 pr-4 font-medium">Email</th>
                      <th className="py-3 pr-4 font-medium">Class</th>
                      <th className="hidden py-3 pr-4 font-medium lg:table-cell">Enrolled</th>
                      <th className="py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id} className="border-b transition last:border-0 hover:bg-muted/40">
                        <td className="py-3 pr-4 font-medium">
                          {s.firstName} {s.lastName}
                        </td>
                        <td className="max-w-[220px] truncate py-3 pr-4 text-muted-foreground">{s.user.email}</td>
                        <td className="py-3 pr-4">{s.class?.name ?? "—"}</td>
                        <td className="hidden py-3 pr-4 text-muted-foreground lg:table-cell">{formatDate(s.enrollmentDate)}</td>
                        <td className="py-3 text-right">
                          <StudentActions id={s.id} href={`/admin/students/${s.id}`} />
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
