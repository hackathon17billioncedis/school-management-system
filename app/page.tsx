import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function RootPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");
  const role = session.user?.role as string;
  redirect(role === "ADMIN" ? "/admin" : role === "TEACHER" ? "/teacher" : "/student");
}
