import { auth } from "@/lib/auth";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { signOut } from "next-auth/react";
import {
  Users,
  School,
  BookOpen,
  UserPlus,
  LogOut,
  Moon,
  Sun,
  Settings,
  ClipboardList,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";

import type { ComponentType } from "react";

type NavItem = { label: string; href: string; icon: ComponentType<{ className?: string }> };

const navItems: Record<string, NavItem[]> = {
  ADMIN: [
    { label: "Dashboard", href: "/admin", icon: ClipboardList },
    { label: "Students", href: "/admin/students", icon: Users },
    { label: "Teachers", href: "/admin/teachers", icon: School },
    { label: "Classes", href: "/admin/classes", icon: BookOpen },
    { label: "Subjects", href: "/admin/subjects", icon: UserPlus },
  ],
  TEACHER: [
    { label: "Dashboard", href: "/teacher", icon: ClipboardList },
    { label: "Attendance", href: "/teacher/attendance", icon: ClipboardList },
    { label: "Grades", href: "/teacher/grades", icon: School },
  ],
  STUDENT: [
    { label: "My profile", href: "/student", icon: ClipboardList },
    { label: "My attendance", href: "/student/attendance", icon: ClipboardList },
    { label: "My grades", href: "/student/grades", icon: School },
  ],
};

export async function NavSidebar() {
  const session = await auth();
  const role = (session?.user?.role as keyof typeof navItems) ?? "STUDENT";
  const { theme, setTheme } = useTheme();

  return (
    <Sidebar className="hidden lg:flex">
      <SidebarHeader>
        <div className="flex h-14 items-center gap-3 px-4 font-semibold">
          <span className="text-lg">🏫</span>
          <span>School App</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{role} — navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {(navItems[role] ?? []).map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild>
                      <a href={item.href}>
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <Badge variant="outline">{role}</Badge>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
