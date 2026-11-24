"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { saveGrade } from "@/lib/actions";
import { useRouter } from "next/navigation";

type StudentRow = { id: string; firstName: string; lastName: string };

export function GradesForm({
  classId,
  subjectId,
  classes,
  subjects,
  students,
  existing,
}: {
  classId: string;
  subjectId: string;
  classes: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
  students: StudentRow[];
  existing: { studentId: string; score: number; maxScore: number; term: string }[];
}) {
  const [selClass, setSelClass] = useState(classId);
  const [selSubject, setSelSubject] = useState(subjectId);
  const [term, setTerm] = useState(existing[0]?.term ?? "");
  const [rows, setRows] = useState<Array<{ studentId: string; score: number }>>(
    students.map((s) => ({
      studentId: s.id,
      score: existing.find((e) => e.studentId === s.id)?.score ?? 0,
    }))
  );
  const router = useRouter();
  const maxScore = 100;

  function setScore(studentId: string, score: string) {
    setRows((r) =>
      r.map((x) => (x.studentId === studentId ? { ...x, score: Number(score || 0) } : x))
    );
  }

  async function handleSave() {
    if (!selSubject || !term) {
      toast.error("Pick a subject and a term");
      return;
    }
    try {
      for (const row of rows) {
        await saveGrade(selSubject, row.studentId, row.score, term);
      }
      toast.success("Grades saved");
      router.refresh();
    } catch (err) {
      toast.error((err as Error)?.message || "Failed to save");
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label>Class</Label>
          <Select value={selClass} onValueChange={setSelClass}>
            <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
            <SelectContent>
              {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Subject</Label>
          <Select value={selSubject} onValueChange={setSelSubject}>
            <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
            <SelectContent>
              {subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Term (e.g. Fall 2026)</Label>
          <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Midterm 2026" />
        </div>
      </div>
      {students.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Score</th>
                <th className="py-2 pr-4">Max</th>
                <th className="py-2 pr-4">%</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const s = students.find((x) => x.id === r.studentId);
                const pct = Math.round((r.score / maxScore) * 100);
                return (
                  <tr key={r.studentId} className="border-b">
                    <td className="py-3 pr-4">{s ? `${s.firstName} ${s.lastName}` : "—"}</td>
                    <td className="py-3 pr-4">
                      <Input
                        type="number"
                        min={0}
                        max={maxScore}
                        value={r.score}
                        onChange={(e) => setScore(r.studentId, e.target.value)}
                        className="w-24"
                      />
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{maxScore}</td>
                    <td className="py-3 pr-4">{pct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Button type="button" onClick={() => void handleSave()} disabled={!selSubject || !term}>
        Save grades
      </Button>
    </div>
  );
}
