import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateISO(date: Date): string {
  return new Date(date).toISOString().split("T")[0];
}

export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** Midnight UTC for a YYYY-MM-DD string (or today). Attendance is stored this way. */
export function dayUTC(input?: string): Date {
  const d = input ? new Date(`${input}T00:00:00.000Z`) : new Date();
  if (!input) d.setUTCHours(0, 0, 0, 0);
  return d;
}

export function initials(first?: string | null, last?: string | null) {
  return `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "?";
}
