import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  return Response.json({
    email: session?.user?.email ?? null,
    role: session?.user?.role ?? null,
  });
}
