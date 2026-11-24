import { db } from "@/lib/db";
import { EditStudentForm } from "@/components/admin/edit-student-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateISO } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function StudentEditPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const student = await db.student.findUnique({
    where: { id },
    include: { user: true, class: true },
  });
  if (!student) {
    return <p className="py-10 text-center text-muted-foreground">Student not found</p>;
  }
  const classes = await db.class.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button asChild variant="ghost"><Link href="/admin/students"><ArrowLeft className="mr-1 h-4 w-4" />Back</Link></Button>
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Edit student</h1>
        <p className="text-muted-foreground">
          {student.firstName} {student.lastName}
        </p>
      </div>
      <Card>
        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
        <CardContent>
          <EditStudentForm student={student} classes={classes} />
        </CardContent>
      </Card>
      <div className="text-sm text-muted-foreground">
        <p>Enrollment date: {student.enrollmentDate?.toLocaleDateString()}</p>
        <p>Email: {student.user.email}</p>
      </div>
    </div>
  );
}
