"use client";

import type { ActionResult } from "@/lib/actions";

/** Turns a server action that returns { ok, error } into one that throws, for try/catch UIs. */
export function unwrap<A extends unknown[]>(fn: (...a: A) => Promise<ActionResult>) {
  return async (...a: A) => {
    const r = await fn(...a);
    if (!r.ok) throw new Error(r.error);
  };
}
