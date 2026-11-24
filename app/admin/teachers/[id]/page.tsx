import { db } from "@/lib/db";
import { EditTeacherForm } from "@/components/admin/edit-teacher-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link2, Users2 } from "lucide-react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function TeacherEditPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const teacher = await db.teacher.findUnique({
    where: { id },
    include: { user: true, class: true },
  });
  if (!teacher) return <p className="py-10 text-center text-muted-foreground">Teacher not found</p>;
  const classes = await db.class.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button asChild variant="ghost"><Link href="/admin/teachers"><ArrowLeft className="mr-1 h-4 w-4" />Back</Link></Button>
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Edit teacher</h1>
        <p className="text-muted-foreground">
          {teacher.firstName} {teacher.lastName}
        </p>
      </div>
      <Card>
        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
        <CardContent>
          <EditTeacherForm teacher={teacher} classes={classes} />
        </CardContent>
      </Card>
      <div className="text-sm text-muted-foreground">
        <p>Email: {teacher.user.email}</p>
        <p>Assigned class: {teacher.class?.name ?? "None"}</p>
      </div>
    </div>
  );
}
