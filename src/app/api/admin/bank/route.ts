import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { adminSubject, devOnly } from "@/lib/admin/guard";
import type { BankShard, Question } from "@/lib/types";

export async function GET(req: NextRequest) {
  const blocked = devOnly();
  if (blocked) return blocked;
  const SUBJECT = adminSubject(req);
  const root = process.cwd();
  const dir = path.join(root, "data/bank", SUBJECT);
  const questions: Question[] = [];
  if (fs.existsSync(dir))
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json"))
      questions.push(...(JSON.parse(fs.readFileSync(path.join(/*turbopackIgnore: true*/ dir, f), "utf8")) as BankShard).questions);
  const read = (p: string) => (fs.existsSync(path.join(/*turbopackIgnore: true*/ root, p)) ? JSON.parse(fs.readFileSync(path.join(/*turbopackIgnore: true*/ root, p), "utf8")) : null);
  return NextResponse.json({
    questions: questions.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true })),
    overrides: read(`data/overrides/${SUBJECT}.json`) ?? {},
    report: read(SUBJECT === "h2-physics" ? "data/ingest-report.json" : `data/ingest-report.${SUBJECT}.json`),
    syllabus: read(`syllabus/${SUBJECT}.json`),
    sample: req.nextUrl.searchParams.has("sample"),
  });
}
