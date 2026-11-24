"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { registerUser } from "@/lib/actions";
import { cn } from "@/lib/utils";

type Role = "STUDENT" | "TEACHER";

export function RegisterForm({ classes }: { classes: { id: string; name: string }[] }) {
  const [role, setRole] = useState<Role>("STUDENT");
  const [classId, setClassId] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") ?? "");
    if (password !== String(fd.get("confirmPassword") ?? "")) {
      toast.error("Passwords don't match");
      return;
    }
    startTransition(async () => {
      const res = await registerUser({
        email: String(fd.get("email") ?? ""),
        password,
        role,
        firstName: String(fd.get("firstName") ?? ""),
        lastName: String(fd.get("lastName") ?? ""),
        dateOfBirth: String(fd.get("dateOfBirth") ?? "") || undefined,
        department: String(fd.get("department") ?? "") || undefined,
        classId: classId || undefined,
      });
      if (!res.ok) return void toast.error(res.error);
      toast.success("Account created. You can sign in now.");
      router.push("/auth/login");
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {(["STUDENT", "TEACHER"] as Role[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={cn(
              "rounded-lg py-2 text-sm font-medium transition",
              role === r ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {r === "STUDENT" ? "Student" : "Teacher"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" name="firstName" required placeholder="Ama" className="h-11" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" name="lastName" required placeholder="Mensah" className="h-11" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@school.local" required className="h-11" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="h-11" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required className="h-11" />
        </div>
      </div>

      {role === "STUDENT" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="dateOfBirth">Date of birth</Label>
            <Input id="dateOfBirth" name="dateOfBirth" type="date" required className="h-11" />
          </div>
          <div className="space-y-2">
            <Label>Class</Label>
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder={classes.length ? "Optional" : "No classes yet"} />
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
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Input id="department" name="department" required placeholder="Mathematics" className="h-11" />
        </div>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="h-11 w-full bg-gradient-to-r from-indigo-600 to-violet-600 font-semibold text-white shadow-lg shadow-indigo-500/25"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create account"}
      </Button>
    </form>
  );
}
