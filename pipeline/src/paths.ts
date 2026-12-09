import path from "node:path";
import { fileURLToPath } from "node:url";
import type { SubjectId } from "../../src/lib/types";
import { DEFAULT_SUBJECT_ID, SUBJECT_IDS, SUBJECTS, type SubjectConfig } from "../../src/subjects/index";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const CACHE = path.join(ROOT, "pipeline/cache");
export const DATA = path.join(ROOT, "data");
export const PUBLIC = path.join(ROOT, "public");

/**
 * The subject this pipeline run is for: `--subject <id>` (also accepts `physics`, `chemistry`, `biology`) or the
 * ONTHEGO_SUBJECT environment variable. Defaults to H2 Physics. Every cache, data file and output is scoped by it.
 */
export function resolveSubject(argv: string[] = process.argv, env: Record<string, string | undefined> = process.env): SubjectId {
  const i = argv.indexOf("--subject");
  const raw = (i >= 0 ? argv[i + 1] : undefined) ?? env.ONTHEGO_SUBJECT;
  if (!raw) return DEFAULT_SUBJECT_ID;
  const id = (raw.startsWith("h2-") ? raw : `h2-${raw}`).toLowerCase() as SubjectId;
  if (!SUBJECT_IDS.includes(id)) throw new Error(`unknown subject "${raw}" (expected one of: ${SUBJECT_IDS.join(", ")})`);
  return id;
}

export const SUBJECT: SubjectId = resolveSubject();
export const SUBJECT_CONFIG: SubjectConfig = SUBJECTS[SUBJECT];

/**
 * Per-subject cache folder. Physics keeps the original flat layout (pipeline/cache/extract, ...) so existing caches stay
 * valid; the other subjects live under pipeline/cache/<subject>/. Page renders are keyed by PDF hash and shared.
 */
export const subjectCache = (name: string, subject: SubjectId = SUBJECT) => (subject === "h2-physics" ? path.join(CACHE, name) : path.join(CACHE, subject, name));

/** Ingest report: Physics keeps data/ingest-report.json, the others get data/ingest-report.<subject>.json. */
export const reportFile = (subject: SubjectId = SUBJECT) => path.join(DATA, subject === "h2-physics" ? "ingest-report.json" : `ingest-report.${subject}.json`);

/** Where agents write classification/explanation batches. Physics keeps data/agent-output; the others use a subfolder. */
export const agentOutDir = (subject: SubjectId = SUBJECT) => (subject === "h2-physics" ? path.join(DATA, "agent-output") : path.join(DATA, "agent-output", subject));

export const bankDir = (subject: SubjectId = SUBJECT) => path.join(DATA, "bank", subject);
export const syllabusFile = (subject: SubjectId = SUBJECT) => path.join(ROOT, "syllabus", `${subject}.json`);

/**
 * Local folder of papers; override with LOCAL_PAPERS=/path. Physics keeps `Other JC Prelim 2026`; others default to
 * `Other JC Prelim 2026 - <Subject>` so a mixed folder does not need to be split by hand.
 */
export const LOCAL_PAPERS =
  process.env.LOCAL_PAPERS ?? path.join(ROOT, SUBJECT === "h2-physics" ? "Other JC Prelim 2026" : `Other JC Prelim 2026 - ${SUBJECT_CONFIG.shortName}`);
