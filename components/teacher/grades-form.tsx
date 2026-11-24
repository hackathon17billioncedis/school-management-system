"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveGrades } from "@/lib/actions";
import { cn, initials } from "@/lib/utils";

type StudentRow = { id: string; firstName: string; lastName: string };

function letter(score: number) {
  if (score >= 80) return { g: "A", c: "text-emerald-600 bg-emerald-500/10" };
  if (score >= 70) return { g: "B", c: "text-sky-600 bg-sky-500/10" };
  if (score >= 60) return { g: "C", c: "text-amber-600 bg-amber-500/10" };
  if (score >= 50) return { g: "D", c: "text-orange-600 bg-orange-500/10" };
  return { g: "F", c: "text-rose-600 bg-rose-500/10" };
}

export function GradesForm({
  subjects,
  subjectId,
  terms,
  term,
  students,
  existing,
}: {
  subjects: { id: string; label: string }[];
  subjectId: string;
  terms: string[];
  term: string;
  students: StudentRow[];
  existing: { studentId: string; score: number }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [scores, setScores] = useState<Record<string, string>>(() =>
    Object.fromEntries(students.map((s) => [s.id, String(existing.find((e) => e.studentId === s.id)?.score ?? "")]))
  );

  const go = (subject: string, t: string) =>
    router.push(`/teacher/grades?subject=${encodeURIComponent(subject)}&term=${encodeURIComponent(t)}`);

  function save() {
    const entries: { studentId: string; score: number }[] = [];
    for (const s of students) {
      const raw = scores[s.id]?.trim();
      if (!raw) continue; // blank = not graded yet
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 0 || n > 100) {
        toast.error(`${s.firstName} ${s.lastName}: score must be a whole number from 0 to 100`);
        return;
      }
      entries.push({ studentId: s.id, score: n });
    }
    if (entries.length === 0) return void toast.error("Enter at least one score");
    startTransition(async () => {
      const res = await saveGrades(subjectId, term, entries);
      if (!res.ok) return void toast.error(res.error);
      toast.success(`Saved ${entries.length} score${entries.length === 1 ? "" : "s"}`);
      router.refresh();
    });
  }

  const filled = Object.values(scores).filter((v) => v.trim() !== "").map(Number).filter((n) => !Number.isNaN(n));
  const avg = filled.length ? Math.round(filled.reduce((a, b) => a + b, 0) / filled.length) : null;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
          <div className="space-y-2">
            <Label>Subject</Label>
            <Select value={subjectId} onValueChange={(v) => go(v, term)}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Term</Label>
            <Select value={term} onValueChange={(v) => go(subjectId, v)}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {terms.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2 text-xs sm:col-span-2 lg:col-span-1">
            <span className="rounded-full border bg-background px-2.5 py-1 font-medium">
              Graded: {filled.length}/{students.length}
            </span>
            <span className="rounded-full border bg-background px-2.5 py-1 font-medium">Average: {avg ?? "—"}</span>
          </div>
        </CardContent>
      </Card>

      {students.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">No students in this class.</CardContent>
        </Card>
      ) : (
        <Card>
          <ul className="divide-y">
            {students.map((s) => {
              const v = scores[s.id] ?? "";
              const n = Number(v);
              const l = v.trim() !== "" && !Number.isNaN(n) ? letter(n) : null;
              return (
                <li key={s.id} className="flex items-center gap-3 px-4 py-3 sm:px-6">
                  <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary sm:flex">
                    {initials(s.firstName, s.lastName)}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {s.firstName} {s.lastName}
                  </span>
                  <span className={cn("w-8 rounded-md py-1 text-center text-xs font-bold", l?.c ?? "text-muted-foreground")}>
                    {l?.g ?? "—"}
                  </span>
                  <Input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={100}
                    value={v}
                    placeholder="—"
                    onChange={(e) => setScores((prev) => ({ ...prev, [s.id]: e.target.value }))}
                    className="h-10 w-20 text-center"
                    aria-label={`Score for ${s.firstName} ${s.lastName}`}
                  />
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {students.length > 0 && (
        <div className="sticky bottom-20 z-10 flex justify-end md:bottom-4">
          <Button onClick={save} disabled={pending} size="lg" className="w-full shadow-lg shadow-primary/25 sm:w-auto">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save grades
          </Button>
        </div>
      )}
    </div>
  );
}
