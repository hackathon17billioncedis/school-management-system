import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import {
  Users,
  Lock,
  Mail,
  Shield,
  RefreshCcw,
  Loader2,
} from "lucide-react";

export const metadata = {
  title: "Login",
  description: "Sign in to the School Management System",
};

export default async function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });
    if (res?.error) {
      toast.error("Invalid email or password");
      setLoading(false);
      return;
    }
    const me = await fetch("/api/me").then((r) => r.json());
    const role = me?.role === "ADMIN" ? "/admin" : me?.role === "TEACHER" ? "/teacher" : "/student";
    router.push(role);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-br bg-primary/5 px-4 py-12">
      <div className="w-full max-w-md">
        <Card className="p-8 md:p-10 bg-card">
          <CardHeader className="text-center mb-6">
            <CardTitle className="text-2xl font-bold tracking-tight text-primary">
              Welcome back
            </CardTitle>
            <CardDescription className="text-muted-foreground text-sm">
              Sign in to your account
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email" className="block text-sm font-medium mb-1.5">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@school.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder-muted-foreground focus:border-primary transition-colors"
                />
              </div>

              <div>
                <Label htmlFor="password" className="block text-sm font-medium mb-1.5">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder-muted-foreground focus:border-primary transition-colors"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary px-4 py-2.5 text-primary-foreground font-medium shadow-sm hover:bg-primary/90 transition-colors flex items-center gap-2.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>

            <div className="text-center pt-4">
              <p className="text-sm text-muted-foreground">
                Don&apos;t have an account?
              </p>
              <Button
                asChild
                href="/auth/register"
                className="text-primary underline-offset-2 hover:underline text-sm font-medium"
              >
                Register
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}