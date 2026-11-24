"use client";

import { useState, useTransition } from "react";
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
import { registerUser } from "@/lib/actions";
import { db } from "@/lib/db";

type ClassRow = { id: string; name: string };
type Role = "ADMIN" | "TEACHER" | "STUDENT";

export default async function RegisterPage() {
  const classes = await db.class.findMany({ orderBy: { name: "asc" } });
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
      <RegisterCard classes={classes} />
    </main>
  );
}

function RegisterCard({ classes }: { classes: ClassRow[] }) {
  const [role, setRole] = useState<Role>("STUDENT");
  const [isPending, startTransition] = useTransition();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const payload = {
      email: fd.get("email") as string,
      password: fd.get("password") as string,
      role,
      firstName: fd.get("firstName") as string || undefined,
      lastName: fd.get("lastName") as string || undefined,
      dateOfBirth: fd.get("dateOfBirth") as string || undefined,
      department: fd.get("department") as string || undefined,
      classId: fd.get("classId") as string || undefined,
    };
    startTransition(async () => {
      try {
        await registerUser(payload);
        toast.success("Account created — head to the login page");
        (e.currentTarget as HTMLFormElement).reset();
      } catch (err) {
        toast.error((err as Error)?.message || "Something went wrong");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="you@school.local" required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" placeholder="••••••••" minLength={8} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="••••••••" minLength={8} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
        <Select name="role" value={role} onValueChange={(v) => setRole(v as Role)}>
          <SelectTrigger id="role"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="STUDENT">Student</SelectItem>
            <SelectItem value="TEACHER">Teacher</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {role !== "ADMIN" && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="firstName">First name</Label>
              <Input id="firstName" name="firstName" required placeholder="Ada" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last name</Label>
              <Input id="lastName" name="lastName" required placeholder="Lovelace" />
            </div>
          </div>
          {role === "STUDENT" ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of birth</Label>
                <Input id="dateOfBirth" name="dateOfBirth" type="date" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="classId">Class</Label>
                <Select name="classId">
                  <SelectTrigger id="classId"><SelectValue placeholder="Select a class (optional)" /></SelectTrigger>
                  <SelectContent>
                    {classes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input id="department" name="department" placeholder="Mathematics" />
            </div>
          )}
        </>
      )}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Creating…" : "Register"}
      </Button>
    </form>
  );
}
