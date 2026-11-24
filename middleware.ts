import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

const PUBLIC_PATHS = ["/auth/login", "/auth/register"];
const HOME: Record<string, string> = { ADMIN: "/admin", TEACHER: "/teacher", STUDENT: "/student" };

export default auth((req) => {
  const { pathname, origin } = req.nextUrl;
  const role = req.auth?.user?.role as string | undefined;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  if (!req.auth) {
    if (isPublic) return NextResponse.next();
    return NextResponse.redirect(new URL("/auth/login", origin));
  }

  const home = HOME[role ?? ""] ?? "/student";
  // Signed-in users don't need the login/register screens.
  if (isPublic) return NextResponse.redirect(new URL(home, origin));

  const section = pathname.split("/").filter(Boolean)[0];
  if (["admin", "teacher", "student"].includes(section) && section !== role?.toLowerCase()) {
    return NextResponse.redirect(new URL(home, origin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\.(?:png|jpg|svg|ico|webp)$).*)"],
};
