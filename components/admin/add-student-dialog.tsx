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
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createStudent } from "@/lib/actions";
import { unwrap } from "@/lib/unwrap";

type ClassRow = { id: string; name: string };

export function AddStudentDialog({ classes }: { classes: ClassRow[] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    setLoading(true);
    try {
      await unwrap(createStudent)({
        firstName: fd.get("firstName") as string,
        lastName: fd.get("lastName") as string,
        email: fd.get("email") as string,
        password: fd.get("password") as string,
        dateOfBirth: fd.get("dateOfBirth") as string,
        classId: fd.get("classId") as string || undefined,
        enrollmentDate: fd.get("enrollmentDate") as string || undefined,
      });
      toast.success("Student created");
      setOpen(false);
      (e.target as HTMLButtonElement).closest("form")?.reset();
    } catch (err) {
      toast.error((err as Error)?.message || "Failed to create student");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Add student</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add new student</DialogTitle>
          <DialogDescription>Creates the user and student records in one step</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>First name</Label>
              <Input name="firstName" required placeholder="Ada" />
            </div>
            <div className="space-y-1">
              <Label>Last name</Label>
              <Input name="lastName" required placeholder="Lovelace" />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input name="email" type="email" required placeholder="ada@school.local" />
          </div>
          <div className="space-y-1">
            <Label>Password</Label>
            <Input name="password" type="password" required placeholder="••••••••" minLength={8} />
          </div>
          <div className="space-y-1">
            <Label>Date of birth</Label>
            <Input name="dateOfBirth" type="date" required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Class</Label>
              <Select name="classId">
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Enrolled</Label>
              <Input name="enrollmentDate" type="date" defaultValue={new Date().toISOString().split("T")[0]} />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating…" : "Create student"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
