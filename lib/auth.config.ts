import type { NextAuthConfig } from "next-auth";

// Edge-safe slice of the auth config: no Prisma, no bcrypt.
// Middleware imports this directly so it never pulls the database client
// into the edge runtime.
export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt" as const },
  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = (user as { role?: string }).role;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string | undefined;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
