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
import { updateTeacher } from "@/lib/actions";
import { unwrap } from "@/lib/unwrap";

type TeacherRow = {
  id: string;
  firstName: string;
  lastName: string;
  user: { email: string };
  classId: string | null;
};

type ClassRow = { id: string; name: string };

export function EditTeacherForm({
  teacher,
  classes,
}: {
  teacher: TeacherRow;
  classes: ClassRow[];
}) {
  const [isPending, setIsPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    setIsPending(true);
    try {
      await unwrap(updateTeacher)(teacher.id, {
        firstName: fd.get("firstName") as string,
        lastName: fd.get("lastName") as string,
        email: fd.get("email") as string,
        department: fd.get("department") as string,
        classId: (fd.get("classId") as string) || null,
      });
      toast.success("Teacher updated");
    } catch (err) {
      toast.error((err as Error)?.message || "Failed to update");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>First name</Label>
          <Input name="firstName" defaultValue={teacher.firstName} />
        </div>
        <div className="space-y-1">
          <Label>Last name</Label>
          <Input name="lastName" defaultValue={teacher.lastName} />
        </div>
      </div>
      <div className="space-y-1">
        <Label>Email</Label>
        <Input name="email" type="email" defaultValue={teacher.user.email} />
      </div>
      <div className="space-y-1">
        <Label>Class</Label>
        <Select name="classId" defaultValue={teacher.classId ?? ""}>
          <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
          <SelectContent>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={isPending}>{isPending ? "Saving…" : "Save changes"}</Button>
    </form>
  );
}
