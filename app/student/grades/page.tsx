import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { average } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentGradesPage() {
  const session = await auth();
  const student = await db.student.findUnique({
    where: { userId: session!.user.id },
    select: { id: true },
  });
  if (!student) return <p className="p-4 sm:p-6">Student not found</p>;

  const grades = await db.grade.findMany({
    where: { studentId: student.id },
    include: { subject: true },
    orderBy: [{ subject: { name: "asc" } }, { term: "asc" }],
  });

  const bySubject = new Map<string, { subjectName: string; records: { term: string; score: number; maxScore: number }[] }>();
  for (const g of grades) {
    if (!bySubject.has(g.subject.id)) {
      bySubject.set(g.subject.id, { subjectName: g.subject.name, records: [] });
    }
    bySubject.get(g.subject.id)!.records.push({
      term: g.term,
      score: g.score,
      maxScore: g.maxScore,
    });
  }

  const allPct = grades.map((g) => (g.maxScore ? (g.score / g.maxScore) * 100 : 0));
  const overall = average(allPct);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Grades</h1>
          <p className="text-muted-foreground text-sm">
            Scores grouped by subject and term
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Overall average</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{overall ? `${Math.round(overall)}%` : "—"}</div>
            <p className="text-xs text-muted-foreground">Across {grades.length} records</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bySubject.size}</div>
            <p className="text-xs text-muted-foreground">with recorded grades</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{grades.length}</div>
            <p className="text-xs text-muted-foreground">Grade entries</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Best score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {grades.length > 0 ? `${Math.max(...grades.map((g) => g.score))}` : "—"}
            </div>
            <p className="text-xs text-muted-foreground">Single entry</p>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {bySubject.size > 0 ? (
          [...bySubject.values()].map((entry) => {
            const pcts = entry.records.map((r) => (r.maxScore ? (r.score / r.maxScore) * 100 : 0));
            const avgPct = average(pcts) ?? 0;
            const best = Math.max(...entry.records.map((r) => r.score));
            return (
              <Card key={entry.subjectName} className="overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">{entry.subjectName}</CardTitle>
                  <CardDescription>{entry.records.length} term(s)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {entry.records.map((r) => (
                      <div
                        key={`${r.term}-${entry.subjectName}`}
                        className="flex items-center justify-between p-2 border-b last:border-0"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{r.term}</p>
                          <p className="text-xs text-muted-foreground">
                            {r.score} / {r.maxScore}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {Math.round((r.score / r.maxScore) * 100)}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="border-t">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Average</span>
                    <span className="font-semibold">{Math.round(avgPct)}%</span>
                    <span className="text-muted-foreground">Best</span>
                    <span className="font-semibold">{best}</span>
                  </div>
                </CardFooter>
              </Card>
            );
          })
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No grades recorded yet.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

