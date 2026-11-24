import { NextRequest, NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

const PUBLIC_PATHS = ["/auth/login", "/auth/register"];

export async function middleware(req: NextRequest) {
  const url = new URL(req.url);
  const pathname = url.pathname;

  // NextAuth's own endpoints must never be intercepted by role routing.
  if (pathname.startsWith("/api/auth")) return NextResponse.next();

  const segments = pathname.split("/").filter(Boolean);
  const rolePath = segments[0];
  const isRolePath = ["admin", "teacher", "student"].includes(rolePath);
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  const session = await auth();
  const userRole = session?.user?.role as string | undefined;

  if (!session) {
    if (isPublic || pathname === "/") return NextResponse.next();
    return NextResponse.redirect(new URL("/auth/login", url.origin));
  }

  if (isRolePath) {
    const allowed = rolePath === userRole?.toLowerCase();
    if (!allowed) {
      const fallback = userRole === "ADMIN" ? "/admin" : userRole === "TEACHER" ? "/teacher" : "/student";
      return NextResponse.redirect(new URL(fallback, url.origin));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|globals.css|api/auth).*)"],
};
