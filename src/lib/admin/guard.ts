import { NextResponse, type NextRequest } from "next/server";
import type { SubjectId } from "@/lib/types";
import { DEFAULT_SUBJECT_ID, isSubjectId } from "@/subjects";

/** Subject an admin request is about (`?subject=h2-chemistry`); Physics when absent or unknown. */
export function adminSubject(req: NextRequest): SubjectId {
  const s = req.nextUrl.searchParams.get("subject");
  return isSubjectId(s) ? s : DEFAULT_SUBJECT_ID;
}

/** The review tooling only exists on a developer machine: every admin route 404s in production builds. */
export function devOnly(): NextResponse | null {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) return new NextResponse("Not found", { status: 404 });
  return null;
}
