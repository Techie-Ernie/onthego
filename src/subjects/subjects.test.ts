import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Syllabus, SubjectId } from "@/lib/types";
import { SUBJECTS, SUBJECT_IDS, paceMs, subjectConfig, subjectOfQid } from "./index";
import { TOPIC_BY_ID, chapterOrder, sectionsFor, topicsFor } from "./topics";
import { deriveUserData } from "@/lib/hooks";
import type { Attempt } from "@/lib/store/schema";

const syllabus = (s: SubjectId) => JSON.parse(fs.readFileSync(path.join(__dirname, "../../syllabus", `${s}.json`), "utf8")) as Syllabus;

describe("subject configs", () => {
  it("has a unique id prefix per subject, and Physics keeps its legacy empty prefix", () => {
    expect(SUBJECTS["h2-physics"].idPrefix).toBe("");
    const prefixes = SUBJECT_IDS.map((s) => SUBJECTS[s].idPrefix);
    expect(new Set(prefixes).size).toBe(prefixes.length);
  });

  it("maps question ids to subjects (unprefixed ids are Physics)", () => {
    expect(subjectOfQid("ri-2026-prelim-p1-q7")).toBe("h2-physics");
    expect(subjectOfQid("chem-ri-2026-prelim-p1-q7")).toBe("h2-chemistry");
    expect(subjectOfQid("bio-ri-2026-prelim-p1-q7")).toBe("h2-biology");
  });

  it("falls back to Physics for unknown subjects", () => {
    expect(subjectConfig("nope").id).toBe("h2-physics");
    expect(paceMs("h2-chemistry")).toBe(120_000);
    expect(paceMs("h2-physics")).toBe(90_000);
  });

  it("has unique question type ids within a subject", () => {
    for (const s of SUBJECT_IDS) {
      const ids = SUBJECTS[s].questionTypes.map((t) => t.id);
      expect(new Set(ids).size, s).toBe(ids.length);
    }
  });
});

describe("syllabi", () => {
  it("has globally unique topic ids (topic lookups are shared across subjects)", () => {
    const all = SUBJECT_IDS.flatMap((s) => topicsFor(s).map((t) => t.id));
    expect(new Set(all).size).toBe(all.length);
    expect(Object.keys(TOPIC_BY_ID).length).toBe(all.length);
  });

  for (const s of SUBJECT_IDS) {
    describe(s, () => {
      const syl = syllabus(s);
      it("matches the SEAB syllabus code and is internally consistent", () => {
        expect(syl.subject).toBe(s);
        expect(syl.syllabusCode).toBe(SUBJECTS[s].code);
        const topicIds = syl.topics.map((t) => t.id);
        expect(new Set(topicIds).size).toBe(topicIds.length);
        // every topic is in exactly one section, and every section entry exists
        const inSections = syl.sections.flatMap((x) => x.topicIds);
        expect([...inSections].sort()).toEqual([...topicIds].sort());
        for (const t of syl.topics) {
          expect(syl.sections.find((x) => x.id === t.sectionId)?.topicIds).toContain(t.id);
          expect(t.outcomes.length, t.id).toBeGreaterThan(0);
          expect(t.keywords.length, t.id).toBeGreaterThan(0);
          for (const o of t.outcomes) {
            expect(o.id.startsWith(`${t.id}.`), o.id).toBe(true);
            expect(o.text.length, o.id).toBeGreaterThan(10);
          }
        }
      });

      it("has the generated client topics in sync with the syllabus (run `node scripts/gen-topics.mjs`)", () => {
        expect(topicsFor(s).map((t) => t.id)).toEqual(syl.topics.map((t) => t.id));
        expect(chapterOrder(s)).toEqual(syl.sections.flatMap((x) => x.topicIds));
        expect(sectionsFor(s).map((x) => x.name)).toEqual(syl.sections.map((x) => x.name));
        for (const t of syl.topics) expect(Object.keys(TOPIC_BY_ID[t.id].outcomes)).toEqual(t.outcomes.map((o) => o.id));
      });
    });
  }
});

describe("per-subject user data", () => {
  const attempt = (qid: string, chapter: string, correct: boolean): Attempt => ({
    id: `a:${qid}`, quizId: "z", qid, chosen: "A", answer: correct ? "A" : "B", correct, guessed: false, unsure: false, timeMs: 1000, at: 1,
    chapter, primaryType: null, updatedAt: 1, deviceId: "d",
  });
  const all = [attempt("ri-2026-prelim-p1-q1", "waves", true), attempt("chem-ri-2026-prelim-p1-q1", "chemical-bonding", false), attempt("bio-ri-2026-prelim-p1-q1", "enzymes", true)];

  it("keeps everything when no subject is given", () => {
    expect(deriveUserData(all, [], []).attempts).toHaveLength(3);
  });

  it("only counts the requested subject's attempts and chapters", () => {
    const chem = deriveUserData(all, [], [], Date.now(), "h2-chemistry");
    expect(chem.attempts.map((a) => a.qid)).toEqual(["chem-ri-2026-prelim-p1-q1"]);
    expect(Object.keys(chem.chapters)).toEqual(["chemical-bonding"]);
    const phys = deriveUserData(all, [], [], Date.now(), "h2-physics");
    expect(Object.keys(phys.stats)).toEqual(["ri-2026-prelim-p1-q1"]);
  });
});
