import { auth } from "@/lib/auth";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { LogOut } from "lucide-react";

export async function TopBar() {
  const session = await auth();
  const role = session?.user?.role as string | undefined;

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 backdrop-blur px-4 md:px-6">
      <div className="flex items-center gap-2 lg:hidden">
        <SidebarTrigger />
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="secondary">{role}</Badge>
        <form action={async () => {
          "use server";
          await signOut({ redirect: true });
        }}>
          <Button type="submit" variant="outline" size="sm">
            <LogOut className="h-4 w-4 mr-1" />
            Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
