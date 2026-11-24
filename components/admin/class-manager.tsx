"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { assignTeacherToClass, createClass } from "@/lib/actions";

type Row = { id: string; name: string };
type TeacherRow = { id: string; firstName: string; lastName: string };

export function ClassManager({ classes, teachers }: { classes: Row[]; teachers: TeacherRow[] }) {
  const [name, setName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("10");
  const [assignClass, setAssignClass] = useState("");
  const [assignTeacher, setAssignTeacher] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function create(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createClass({ name: name.trim(), gradeLevel: Number(gradeLevel) });
      if (!res.ok) return void toast.error(res.error);
      toast.success(`Class ${name.trim()} created`);
      setName("");
      router.refresh();
    });
  }

  function assign(e: React.FormEvent) {
    e.preventDefault();
    if (!assignClass || !assignTeacher) return;
    startTransition(async () => {
      const res = await assignTeacherToClass(assignClass, assignTeacher);
      if (!res.ok) return void toast.error(res.error);
      toast.success("Teacher assigned");
      setAssignClass("");
      setAssignTeacher("");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">New class</CardTitle>
          <CardDescription>Add a class and its grade level.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={create} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="className">Class name</Label>
                <Input id="className" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 11B" required />
              </div>
              <div className="space-y-2">
                <Label>Grade level</Label>
                <Select value={gradeLevel} onValueChange={setGradeLevel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
                      <SelectItem key={g} value={String(g)}>
                        Grade {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" disabled={pending || !name.trim()} className="w-full sm:w-auto">
              Create class
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assign a teacher</CardTitle>
          <CardDescription>Set a teacher&apos;s homeroom class.</CardDescription>
        </CardHeader>
        <CardContent>
          {classes.length === 0 || teachers.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              You need at least one class and one teacher first.
            </p>
          ) : (
            <form onSubmit={assign} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Class</Label>
                  <Select value={assignClass} onValueChange={setAssignClass}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Teacher</Label>
                  <Select value={assignTeacher} onValueChange={setAssignTeacher}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select teacher" />
                    </SelectTrigger>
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
              <Button type="submit" disabled={pending || !assignClass || !assignTeacher} className="w-full sm:w-auto">
                Assign teacher
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
