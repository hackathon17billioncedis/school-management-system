"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClass, assignTeacherToClass } from "@/lib/actions";

type TeacherRow = { id: string; firstName: string; lastName: string };

export async function CreateClassForm() {
  const teachers = await (async () => {
    const { db } = await import("@/lib/db");
    return db.teacher.findMany({ orderBy: { lastName: "asc" } });
  })();

  return (
    <ClassManager teachers={teachers} />
  );
}

function ClassManager({ teachers }: { teachers: TeacherRow[] }) {
  const [name, setName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("9");
  const [assignClass, setAssignClass] = useState("");
  const [assignTeacher, setAssignTeacher] = useState("");
  const [classes, setClasses] = useState<Array<{ id: string; name: string }>>([]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const grade = Number(gradeLevel);
    try {
      await createClass({ name, gradeLevel: grade });
      setName("");
      toast.success("Class created");
      setClasses(await (await import("@/lib/db")).db.class.findMany());
    } catch (err) {
      toast.error((err as Error)?.message || "Failed");
    }
  }

  async function assign(e: React.FormEvent) {
    e.preventDefault();
    if (!assignClass || !assignTeacher) return;
    try {
      await assignTeacherToClass(assignClass, assignTeacher);
      toast.success("Teacher assigned");
      setAssignClass("");
      setAssignTeacher("");
    } catch (err) {
      toast.error((err as Error)?.message || "Failed");
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="pt-4">
          <form onSubmit={create} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Class name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="11B" required /></div>
              <div className="space-y-1">
                <Label>Grade level</Label>
                <Select value={gradeLevel} onValueChange={setGradeLevel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{[9, 10, 11, 12].map((g) => <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit">Create class</Button>
          </form>
        </CardContent>
      </Card>
      {teachers.length > 0 && (
        <Card>
          <CardContent className="pt-4">
            <form onSubmit={assign} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Class</Label>
                  <Select value={assignClass} onValueChange={setAssignClass}>
                    <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                    <SelectContent>
                      {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Assign teacher</Label>
                  <Select value={assignTeacher} onValueChange={setAssignTeacher}>
                    <SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger>
                    <SelectContent>
                      {teachers.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.firstName} {t.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" disabled={!assignClass || !assignTeacher}>Assign teacher</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
