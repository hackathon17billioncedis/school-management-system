import { db } from "@/lib/db";
import { ClassManager } from "@/components/admin/class-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shell/page-header";
import { BookOpen, GraduationCap, Users } from "lucide-react";

export default async function ClassesPage() {
  const [classes, teachers] = await Promise.all([
    db.class.findMany({
      include: {
        _count: { select: { students: true } },
        teachers: { select: { id: true, firstName: true, lastName: true } },
        subjects: { select: { id: true, name: true }, orderBy: { name: "asc" } },
      },
      orderBy: { name: "asc" },
    }),
    db.teacher.findMany({ orderBy: { lastName: "asc" }, select: { id: true, firstName: true, lastName: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Classes" description="Create classes and assign homeroom teachers." />
      <ClassManager classes={classes.map((c) => ({ id: c.id, name: c.name }))} teachers={teachers} />

      {classes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">No classes yet.</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {classes.map((c) => (
            <Card key={c.id} className="transition hover:-translate-y-0.5 hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="text-lg">{c.name}</CardTitle>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  Grade {c.gradeLevel}
                </span>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4 shrink-0" />
                  {c._count.students} student{c._count.students === 1 ? "" : "s"}
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <GraduationCap className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {c.teachers.length ? c.teachers.map((t) => `${t.firstName} ${t.lastName}`).join(", ") : "No teacher assigned"}
                  </span>
                </p>
                <div className="flex items-start gap-2 text-muted-foreground">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="flex flex-wrap gap-1.5">
                    {c.subjects.length ? (
                      c.subjects.map((s) => (
                        <span key={s.id} className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs text-foreground">
                          {s.name}
                        </span>
                      ))
                    ) : (
                      <span>No subjects</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
