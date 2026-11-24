"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createSubject } from "@/lib/actions";

type ClassRow = { id: string; name: string };
type TeacherRow = { id: string; firstName: string; lastName: string };

export function SubjectManager({ classes, teachers }: { classes: ClassRow[]; teachers: TeacherRow[] }) {
  const [name, setName] = useState("");
  const [classId, setClassId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!classId) return void toast.error("Pick a class");
    startTransition(async () => {
      const res = await createSubject({ name: name.trim(), classId, teacherId: teacherId || undefined });
      if (!res.ok) return void toast.error(res.error);
      toast.success("Subject created");
      setName("");
      router.refresh();
    });
  }

  if (classes.length === 0) {
    return <p className="text-sm text-muted-foreground">Create a class first, then add subjects to it.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="subjectName">Subject name</Label>
          <Input id="subjectName" value={name} onChange={(e) => setName(e.target.value)} placeholder="Mathematics" required />
        </div>
        <div className="space-y-2">
          <Label>Class</Label>
          <Select value={classId} onValueChange={setClassId}>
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
          <Label>Teacher (optional)</Label>
          <Select value={teacherId} onValueChange={setTeacherId}>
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
      <Button type="submit" disabled={pending || !name.trim() || !classId} className="w-full sm:w-auto">
        Create subject
      </Button>
    </form>
  );
}
