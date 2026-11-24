"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/db";
import { saveGrade } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  BookOpen,
  School,
  Users,
  Save,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

type Subject = { id: string; name: string; classId: string };
type Student = { id: string; firstName: string; lastName: string; email: string };
type Grade = { subjectId: string; studentId: string; score: number | null; term: string };

export default function TeacherGradesPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [terms, setTerms] = useState<string[]>(["Term 1", "Term 2", "Term 3"]);
  const [selectedTerm, setSelectedTerm] = useState<string>("Term 1");
  const [grades, setGrades] = useState<Record<string, number>>({}); // key: studentId
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await db.subject.findMany({ orderBy: { name: "asc" } });
      setSubjects(s);
      if (s.length && !selectedSubject) setSelectedSubject(s[0].id);
    })();
  }, [selectedSubject]);

  useEffect(() => {
    if (!selectedSubject) return;
    (async () => {
      const subj = await db.subject.findUnique({ where: { id: selectedSubject } });
      if (!subj) return;
      const studs = await db.student.findMany({
        where: { classId: subj.classId },
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
        include: { user: { select: { email: true } } },
      });
      setStudents(studs.map((s) => ({ id: s.id, firstName: s.firstName, lastName: s.lastName, email: s.user.email })));

      const existing = await db.grade.findMany({
        where: { subjectId: selectedSubject, term: selectedTerm },
      });
      const map: Record<string, number> = {};
      existing.forEach((g) => (map[g.studentId] = g.score));
      setGrades(map);
    })();
  }, [selectedSubject, selectedTerm]);

  const handleScoreChange = (studentId: string, value: string) => {
    const n = Number(value);
    setGrades({ ...grades, [studentId]: Number.isFinite(n) ? n : 0 });
  };

  const handleSave = async () => {
    if (!selectedSubject) return;
    setSaving(true);
    try {
      for (const student of students) {
        const score = grades[student.id] ?? 0;
        if (score < 0) continue;
        await saveGrade(selectedSubject, student.id, score, selectedTerm);
      }
      toast.success("Grades saved");
    } catch (err) {
      toast.error(String((err as Error)?.message ?? "Failed to save"));
    } finally {
      setSaving(false);
    }
  };

  const subject = subjects.find((s) => s.id === selectedSubject);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Enter Grades</h1>
          <p className="text-muted-foreground text-sm">
            Record scores by subject and term
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configure</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4 items-end">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-muted-foreground">Subject</label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedSubject(subjects[0]?.id ?? null)}
              className="w-full text-left justify-between px-3"
            >
              <span>{subject ? subject.name : "None"}</span>
              <School className="h-4 w-4 opacity-50" />
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-muted-foreground">Term</label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const i = terms.indexOf(selectedTerm);
                setSelectedTerm(terms[(i + 1) % terms.length]);
              }}
              className="w-full text-left justify-between px-3"
            >
              <span>{selectedTerm}</span>
              <BookOpen className="h-4 w-4 opacity-50" />
            </Button>
          </div>
          <div className="flex items-end gap-2">
            <Button
              onClick={handleSave}
              disabled={!selectedSubject || saving}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium disabled:opacity-60"
            >
              <Save className="h-4 w-4" /> Save all scores
            </Button>
          </div>
        </CardContent>
      </Card>

      {selectedSubject && students.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {subject?.name} — {selectedTerm}
            </CardTitle>
            <CardDescription>
              Enter scores for each student
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead className="w-40">Score</TableHead>
                    <TableHead className="w-24">Max</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((s) => (
                    <TableRow key={s.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{s.firstName} {s.lastName}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{s.email}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={grades[s.id] ?? ""}
                          onChange={(e) => handleScoreChange(s.id, e.target.value)}
                          className="w-20 text-center"
                          placeholder="0"
                        />
                      </TableCell>
                      <TableCell className="text-center text-sm text-muted-foreground">
                        100
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">
            No students found in this class.
          </p>
        </Card>
      )}
    </div>
  );
}
