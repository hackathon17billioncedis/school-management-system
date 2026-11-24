"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { saveAttendance } from "@/lib/actions";
import { useRouter } from "next/navigation";

type StudentRow = { id: string; firstName: string; lastName: string };
type Status = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

export function AttendanceForm({
  classId,
  date,
  classes,
  students,
  existing,
}: {
  classId: string;
  date: string;
  classes: { id: string; name: string }[];
  students: StudentRow[];
  existing: { studentId: string; status: Status }[];
}) {
  const [selectedClass, setSelectedClass] = useState(classId);
  const [selectedDate, setSelectedDate] = useState(date || new Date().toISOString().split("T")[0]);
  const [rows, setRows] = useState<{ studentId: string; status: Status }[]>(
    students.map((s) => ({
      studentId: s.id,
      status: existing.find((e) => e.studentId === s.id)?.status ?? "PRESENT",
    }))
  );
  const router = useRouter();

  function setStatus(studentId: string, status: Status) {
    setRows((r) => r.map((x) => (x.studentId === studentId ? { ...x, status } : x)));
  }

  async function handleSave() {
    if (!selectedClass || !selectedDate) {
      toast.error("Pick a class and date");
      return;
    }
    const entries = rows.filter((r) => r.status).map((r) => ({ studentId: r.studentId, status: r.status }));
    try {
      await saveAttendance(selectedClass, selectedDate, entries);
      toast.success("Attendance saved");
      router.refresh();
    } catch (err) {
      toast.error((err as Error)?.message || "Failed to save");
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSave();
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Class</Label>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
            <SelectContent>
              {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Date</Label>
          <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
        </div>
      </div>
      {students.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const s = students.find((x) => x.id === r.studentId);
                return (
                  <tr key={r.studentId} className="border-b">
                    <td className="py-3 pr-4">{s ? `${s.firstName} ${s.lastName}` : "—"}</td>
                    <td className="py-3 pr-4">
                      <Select value={r.status} onValueChange={(v) => setStatus(r.studentId, v as Status)}>
                        <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PRESENT">Present</SelectItem>
                          <SelectItem value="ABSENT">Absent</SelectItem>
                          <SelectItem value="LATE">Late</SelectItem>
                          <SelectItem value="EXCUSED">Excused</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Button type="submit" disabled={!selectedClass || !selectedDate}>Save attendance</Button>
    </form>
  );
}
