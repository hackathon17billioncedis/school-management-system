import { db } from "@/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SubjectManager } from "@/components/admin/subject-manager";
import { EmptyState, PageHeader } from "@/components/shell/page-header";

export default async function SubjectsPage() {
  const [subjects, classes, teachers] = await Promise.all([
    db.subject.findMany({
      include: {
        class: { select: { name: true } },
        teacher: { select: { firstName: true, lastName: true } },
      },
      orderBy: [{ class: { name: "asc" } }, { name: "asc" }],
    }),
    db.class.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.teacher.findMany({ orderBy: { lastName: "asc" }, select: { id: true, firstName: true, lastName: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Subjects" description="Subjects belong to a class and can have a teacher." />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">New subject</CardTitle>
          <CardDescription>The teacher you pick is the one who enters its grades.</CardDescription>
        </CardHeader>
        <CardContent>
          <SubjectManager classes={classes} teachers={teachers} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">All subjects ({subjects.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          {subjects.length === 0 ? (
            <EmptyState>No subjects yet.</EmptyState>
          ) : (
            <ul className="divide-y">
              {subjects.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-0">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{s.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {s.teacher ? `${s.teacher.firstName} ${s.teacher.lastName}` : "No teacher"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium">{s.class.name}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
