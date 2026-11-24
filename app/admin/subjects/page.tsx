import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SubjectManager } from "@/components/admin/subject-manager";

export default async function SubjectsPage() {
  const [subjects, classes, teachers] = await Promise.all([
    db.subject.findMany({
      include: {
        class: { select: { name: true } },
        teacher: { select: { firstName: true, lastName: true } },
      },
      orderBy: { name: "asc" },
    }),
    db.class.findMany({ orderBy: { name: "asc" } }),
    db.teacher.findMany({ orderBy: { lastName: "asc" } }),
  ]);

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
        <p className="text-muted-foreground">Subjects tied to classes and teachers</p>
      </div>
      <Card>
        <CardContent className="pt-4">
          <SubjectManager classes={classes} teachers={teachers} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Subject list</CardTitle></CardHeader>
        <CardContent>
          {subjects.length === 0 ? (
            <p className="text-sm text-muted-foreground">No subjects yet. Create a class first, then add subjects.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Class</th>
                  <th className="py-2 pr-4">Teacher</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s) => (
                  <tr key={s.id} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">{s.name}</td>
                    <td className="py-3 pr-4">{s.class.name}</td>
                    <td className="py-3 pr-4">
                      {s.teacher ? `${s.teacher.firstName} ${s.teacher.lastName}` : "—"}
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
