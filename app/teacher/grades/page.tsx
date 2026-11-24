import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/shell/page-header";
import { GradesForm } from "@/components/teacher/grades-form";

const DEFAULT_TERMS = ["Term 1", "Term 2", "Term 3"];

export default async function TeacherGradesPage({
  searchParams,
}: {
  searchParams: { subject?: string; term?: string };
}) {
  const session = await auth();
  const teacher = await db.teacher.findUnique({ where: { userId: session!.user.id } });

  const subjects = teacher
    ? await db.subject.findMany({
        where: {
          OR: [{ teacherId: teacher.id }, ...(teacher.classId ? [{ teacherId: null, classId: teacher.classId }] : [])],
        },
        include: { class: { select: { name: true } } },
        orderBy: [{ class: { name: "asc" } }, { name: "asc" }],
      })
    : [];

  if (subjects.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Grades" />
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            You don&apos;t teach any subjects yet. Ask an administrator to assign you one.
          </CardContent>
        </Card>
      </div>
    );
  }

  const subject = subjects.find((s) => s.id === searchParams.subject) ?? subjects[0];
  const usedTerms = await db.grade.findMany({
    where: { subjectId: subject.id },
    distinct: ["term"],
    select: { term: true },
  });
  const terms = Array.from(new Set([...DEFAULT_TERMS, ...usedTerms.map((t) => t.term)]));
  const term = searchParams.term?.trim() || terms[0];

  const [students, grades] = await Promise.all([
    db.student.findMany({
      where: { classId: subject.classId },
      select: { id: true, firstName: true, lastName: true },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    }),
    db.grade.findMany({ where: { subjectId: subject.id, term }, select: { studentId: true, score: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Grades" description="Enter scores out of 100 for each student." />
      <GradesForm
        key={`${subject.id}:${term}`}
        subjects={subjects.map((s) => ({ id: s.id, label: `${s.name} · ${s.class.name}` }))}
        subjectId={subject.id}
        terms={terms}
        term={term}
        students={students}
        existing={grades}
      />
    </div>
  );
}
