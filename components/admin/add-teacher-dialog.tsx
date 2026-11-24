"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { createTeacher } from "@/lib/actions";
import { unwrap } from "@/lib/unwrap";

type ClassRow = { id: string; name: string };

export function AddTeacherDialog({ classes }: { classes: ClassRow[] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    setLoading(true);
    try {
      await unwrap(createTeacher)({
        firstName: fd.get("firstName") as string,
        lastName: fd.get("lastName") as string,
        email: fd.get("email") as string,
        password: fd.get("password") as string,
        department: fd.get("department") as string,
        classId: fd.get("classId") as string || undefined,
      });
      toast.success("Teacher created");
      setOpen(false);
    } catch (err) {
      toast.error((err as Error)?.message || "Failed to create teacher");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Add teacher</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add new teacher</DialogTitle>
          <DialogDescription>Creates the user and teacher records in one step</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>First name</Label>
              <Input name="firstName" required placeholder="Grace" />
            </div>
            <div className="space-y-1">
              <Label>Last name</Label>
              <Input name="lastName" required placeholder="Hopper" />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input name="email" type="email" required placeholder="grace@school.local" />
          </div>
          <div className="space-y-1">
            <Label>Password</Label>
            <Input name="password" type="password" required placeholder="••••••••" minLength={8} />
          </div>
          <div className="space-y-1">
            <Label>Department</Label>
            <Input name="department" required placeholder="Computer Science" />
          </div>
          <div className="space-y-1">
            <Label>Class (optional)</Label>
            <Select name="classId">
              <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating…" : "Create teacher"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
