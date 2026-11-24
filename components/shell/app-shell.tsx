import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { ShellFrame } from "./shell-frame";

export async function AppShell({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");
  const role = (session.user.role ?? "STUDENT") as "ADMIN" | "TEACHER" | "STUDENT";

  let name = session.user.email ?? "User";
  if (role === "STUDENT") {
    const s = await db.student.findUnique({ where: { userId: session.user.id } });
    if (s) name = `${s.firstName} ${s.lastName}`;
  } else if (role === "TEACHER") {
    const t = await db.teacher.findUnique({ where: { userId: session.user.id } });
    if (t) name = `${t.firstName} ${t.lastName}`;
  } else {
    name = "Administrator";
  }

  return (
    <ShellFrame role={role} name={name} email={session.user.email ?? ""}>
      {children}
    </ShellFrame>
  );
}
