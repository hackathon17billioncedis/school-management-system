"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCheck, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { saveAttendance } from "@/lib/actions";
import { cn, initials } from "@/lib/utils";

type Status = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
type StudentRow = { id: string; firstName: string; lastName: string };

const STATUSES: { value: Status; label: string; short: string; active: string }[] = [
  { value: "PRESENT", label: "Present", short: "P", active: "bg-emerald-500 text-white border-emerald-500" },
  { value: "ABSENT", label: "Absent", short: "A", active: "bg-rose-500 text-white border-rose-500" },
  { value: "LATE", label: "Late", short: "L", active: "bg-amber-500 text-white border-amber-500" },
  { value: "EXCUSED", label: "Excused", short: "E", active: "bg-sky-500 text-white border-sky-500" },
];

export function AttendanceForm({
  classId,
  date,
  students,
  existing,
}: {
  classId: string;
  date: string;
  students: StudentRow[];
  existing: { studentId: string; status: Status }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<Record<string, Status>>(() =>
    Object.fromEntries(students.map((s) => [s.id, existing.find((e) => e.studentId === s.id)?.status ?? "PRESENT"]))
  );
  const alreadySaved = existing.length > 0;

  const counts = useMemo(() => {
    const c: Record<Status, number> = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 };
    Object.values(status).forEach((s) => c[s]++);
    return c;
  }, [status]);

  function save() {
    startTransition(async () => {
      const res = await saveAttendance(
        classId,
        date,
        students.map((s) => ({ studentId: s.id, status: status[s.id] }))
      );
      if (!res.ok) return void toast.error(res.error);
      toast.success("Attendance saved");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div className="space-y-2">
            <label htmlFor="date" className="text-sm font-medium">
              Date
            </label>
            <Input
              id="date"
              type="date"
              value={date}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => e.target.value && router.push(`/teacher/attendance?date=${e.target.value}`)}
              className="h-11 w-full sm:w-48"
            />
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {STATUSES.map((s) => (
              <span key={s.value} className="rounded-full border bg-background px-2.5 py-1 font-medium">
                {s.label}: {counts[s.value]}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {alreadySaved && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-300">
          Attendance for this day was already recorded. Saving again updates it.
        </p>
      )}

      {students.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">No students in your class yet.</CardContent>
        </Card>
      ) : (
        <Card>
          <div className="flex items-center justify-between border-b px-4 py-3 sm:px-6">
            <p className="text-sm font-medium">{students.length} students</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStatus(Object.fromEntries(students.map((s) => [s.id, "PRESENT" as Status])))}
            >
              <CheckCheck className="mr-1.5 h-4 w-4" />
              All present
            </Button>
          </div>
          <ul className="divide-y">
            {students.map((s) => (
              <li key={s.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {initials(s.firstName, s.lastName)}
                  </span>
                  <span className="truncate font-medium">
                    {s.firstName} {s.lastName}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 sm:flex">
                  {STATUSES.map((opt) => {
                    const selected = status[s.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setStatus((prev) => ({ ...prev, [s.id]: opt.value }))}
                        className={cn(
                          "h-9 rounded-lg border px-3 text-xs font-medium transition",
                          selected ? opt.active : "bg-background text-muted-foreground hover:bg-muted"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {students.length > 0 && (
        <div className="sticky bottom-20 z-10 flex justify-end md:bottom-4">
          <Button onClick={save} disabled={pending} size="lg" className="w-full shadow-lg shadow-primary/25 sm:w-auto">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save attendance
          </Button>
        </div>
      )}
    </div>
  );
}
