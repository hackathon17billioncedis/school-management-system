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
import { updateStudent } from "@/lib/actions";

type StudentRow = {
  id: string;
  firstName: string;
  lastName: string;
  user: { email: string };
  classId: string | null;
};

type ClassRow = { id: string; name: string };

export function EditStudentForm({
  student,
  classes,
}: {
  student: StudentRow;
  classes: ClassRow[];
}) {
  const [isPending, setIsPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    setIsPending(true);
    try {
      await updateStudent(student.id, {
        firstName: fd.get("firstName") as string,
        lastName: fd.get("lastName") as string,
        email: fd.get("email") as string,
        dateOfBirth: fd.get("dateOfBirth") as string,
        classId: (fd.get("classId") as string) || null,
      });
      toast.success("Student updated");
    } catch (err) {
      toast.error((err as Error)?.message || "Failed to update");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>First name</Label>
          <Input name="firstName" defaultValue={student.firstName} />
        </div>
        <div className="space-y-1">
          <Label>Last name</Label>
          <Input name="lastName" defaultValue={student.lastName} />
        </div>
      </div>
      <div className="space-y-1">
        <Label>Email</Label>
        <Input name="email" type="email" defaultValue={student.user.email} />
      </div>
      <div className="space-y-1">
        <Label>Class</Label>
        <Select name="classId" defaultValue={student.classId ?? ""}>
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
