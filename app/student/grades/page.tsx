import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { average } from "@/lib/utils";
import { GraduationCap, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

type GradeRow = {
  id: string;
  subject: { id: string; name: string };
  score: number;
  maxScore: number;
  term: string;
};

export default async function StudentGradesPage() {
  const session = await auth();
  const student = await db.student.findFirst({
    where: { userId: session?.user?.id },
    select: { id: true },
  });
  if (!student) return <p className="p-6">Student not found</p>;

  const grades: GradeRow[] = await db.grade.findMany({
    where: { studentId: student.id },
    include: { subject: true },
    orderBy: [{ subject: { name: "asc" } }, { term: "asc" }, { score: "desc" }],
  });

  // group by subject, keep last term per subject for the average
  const bySubject = new Map<string, { subjectName: string; terms: Set<string>; records: GradeRow[] }>();
  for (const g of grades) {
    if (!bySubject.has(g.subject.id)) {
      bySubject.set(g.subject.id, { subjectName: g.subject.name, terms: new Set(), records: [] });
    }
    const entry = bySubject.get(g.subject.id)!;
    entry.terms.add(g.term);
    entry.records.push(g);
  }

  const avg = average(grades.map((g) => (g.maxScore ? (g.score / g.maxScore) * 100 : 0)));

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My grades</h1>
        <p className="text-muted-foreground">Grades grouped by subject and term</p>
      </div>
      {bySubject.size > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...bySubject.values()].map((entry) => {
            const max = Math.max(...entry.records.map((g) => g.score));
            const avgPct = Math.round(average(entry.records.map((g) => g.score)) ?? 0);
            return (
              <Card key={entry.subjectName}>
                <CardHeader><CardTitle className="text-lg">{entry.subjectName}</CardTitle></CardHeader>
                <CardContent>
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-xs uppercase text-muted-foreground"><th className="py-1 pr-2">Term</th><th className="py-1 pr-2 text-right">Score</th></tr></thead>
                    <tbody>
                      {entry.records.map((g) => (
                        <tr key={g.id} className="border-b last:border-0">
                          <td className="py-2 pr-2">{g.term}</td>
                          <td className="py-2 pr-2 text-right">{g.score}/{g.maxScore}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Average across terms: {avgPct}% · Best: {max}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      {bySubject.size === 0 && (
        <Card>
          <CardContent>
            <p className="text-muted-foreground">No grades recorded yet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
