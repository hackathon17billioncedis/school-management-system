import { db } from "@/lib/db";
import { CreateClassForm } from "@/components/admin/class-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, User } from "lucide-react";

export default async function ClassesPage() {
  const classes = await db.class.findMany({
    include: {
      students: { select: { id: true } },
      teachers: { select: { id: true, firstName: true, lastName: true } },
      subjects: { select: { id: true, name: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Classes</h1>
        <p className="text-muted-foreground">Create classes and assign teachers</p>
      </div>
      <CreateClassForm />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {classes.map((c) => (
          <Card key={c.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{c.name}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-1">
              <p>Grade level: {c.gradeLevel}</p>
              <p>Students: {c.students.length}</p>
              <p className="flex items-center gap-1">
                {c.teachers.length > 0 ? c.teachers.map((t) => `${t.firstName} ${t.lastName}`).join(", ") : "No teacher assigned"}
              </p>
              <p>Subjects: {c.subjects.map((s) => s.name).join(", ") || "—"}</p>
            </CardContent>
          </Card>
        ))}
        {classes.length === 0 && (
          <p className="text-muted-foreground">No classes yet.</p>
        )}
      </div>
    </div>
  );
}
