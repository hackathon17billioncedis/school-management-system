"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { deleteTeacher } from "@/lib/actions";
import { unwrap } from "@/lib/unwrap";

export function TeacherActions({ id, href }: { id: string; href: string }) {
  const [isPending, startTransition] = useTransition();

  async function onDelete() {
    if (!window.confirm("Delete this teacher and related records?")) return;
    startTransition(async () => {
      try {
        await unwrap(deleteTeacher)(id);
        toast.success("Teacher deleted");
      } catch (err) {
        toast.error((err as Error)?.message || "Failed to delete");
      }
    });
  }

  return (
    <span className="flex items-center justify-end gap-1">
      <Button variant="ghost" size="sm" asChild><a href={href}><Pencil className="h-4 w-4" /><span className="sr-only">Edit</span></a></Button>
      <Button variant="ghost" size="sm" disabled={isPending} onClick={onDelete}>
        <Trash2 className="h-4 w-4 text-destructive" />
        <span className="sr-only">Delete</span>
      </Button>
    </span>
  );
}
