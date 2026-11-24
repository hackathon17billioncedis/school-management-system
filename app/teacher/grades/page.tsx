import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GradesForm } from "@/components/teacher/grades-form";

export const dynamic = "force-dynamic";

export default async function TeacherGradesPage({
  searchParams,
}: {
  searchParams: Promise<{ classId?: string; subjectId?: string }>;
}) {
  const { classId, subjectId } = await searchParams;
  const session = await auth();
  const teacher = await db.teacher.findFirst({ where: { userId: session?.user?.id } });
  const classes = await db.class.findMany({ orderBy: { name: "asc" } });

  const subjects = classId
    ? await db.subject.findMany({ where: { classId }, orderBy: { name: "asc" } })
    : [];

  const students = classId
    ? await db.student.findMany({ where: { classId }, orderBy: { lastName: "asc" } })
    : [];

  const existingGrades = subjectId
    ? await db.grade.findMany({ where: { subjectId }, orderBy: [{ term: "asc" }, { score: "desc" }] })
    : [];

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Grades</h1>
        <p className="text-muted-foreground">Enter scores for students in a subject</p>
      </div>
      <GradesForm
        classId={classId ?? ""}
        subjectId={subjectId ?? ""}
        classes={classes.map((c) => ({ id: c.id, name: c.name }))}
        subjects={subjects.map((s) => ({ id: s.id, name: s.name }))}
        students={students.map((s) => ({ id: s.id, firstName: s.firstName, lastName: s.lastName }))}
        existing={existingGrades.map((g) => ({
          studentId: g.studentId,
          score: g.score,
          maxScore: g.maxScore,
          term: g.term,
        }))}
      />
      {teacher && (
        <Card>
          <CardHeader><CardTitle>Saved grades</CardTitle></CardHeader>
          <CardContent>
            {existingGrades.length === 0 ? (
              <p className="text-sm text-muted-foreground">Select a subject to view saved grades.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                    <th className="py-2 pr-4">Student</th><th className="py-2 pr-4">Score</th><th className="py-2 pr-4">Term</th>
                  </tr>
                </thead>
                <tbody>
                  {existingGrades.map((g, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-3 pr-4">
                        {students.find((s) => s.id === g.studentId)?.firstName}{" "}
                        {students.find((s) => s.id === g.studentId)?.lastName}
                      </td>
                      <td className="py-3 pr-4">
                        {g.score}/{g.maxScore}
                      </td>
                      <td className="py-3 pr-4">{g.term}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
