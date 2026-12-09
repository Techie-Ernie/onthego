import { describe, expect, it } from "vitest";
import { resolveSubject, subjectCache } from "../src/paths";
import { classifyPath } from "../src/discover";

describe("resolveSubject", () => {
  it("defaults to Physics", () => {
    expect(resolveSubject([], {})).toBe("h2-physics");
  });
  it("reads --subject (short or full id) before the environment", () => {
    expect(resolveSubject(["x", "--subject", "chemistry"], { ONTHEGO_SUBJECT: "biology" })).toBe("h2-chemistry");
    expect(resolveSubject(["--subject", "h2-biology"], {})).toBe("h2-biology");
    expect(resolveSubject([], { ONTHEGO_SUBJECT: "Biology" })).toBe("h2-biology");
  });
  it("rejects unknown subjects", () => {
    expect(() => resolveSubject(["--subject", "maths"], {})).toThrow(/unknown subject/);
  });
});

describe("subjectCache", () => {
  it("keeps Physics at the legacy flat path and scopes the others", () => {
    expect(subjectCache("extract", "h2-physics")).toMatch(/pipeline[\\/]cache[\\/]extract$/);
    expect(subjectCache("extract", "h2-chemistry")).toMatch(/pipeline[\\/]cache[\\/]h2-chemistry[\\/]extract$/);
  });
});

describe("classifyPath by subject", () => {
  it("accepts each subject's own papers and rejects the others when the path names a subject", () => {
    expect(classifyPath("RI Chemistry/RI_H2 Chem_P1_QP.pdf", "h2-chemistry").file?.paperNo).toBe(1);
    expect(classifyPath("RI Chemistry/RI_H2 Chem_P1_QP.pdf", "h2-physics").skip).toMatch(/subject h2-chemistry/);
    expect(classifyPath("RI Biology/RI_H2 Biology_P1_QP.pdf", "h2-biology").file?.paperNo).toBe(1);
    expect(classifyPath("RI Biology/RI_H2 Biology_P1_QP.pdf", "h2-chemistry").skip).toMatch(/subject h2-biology/);
  });
  it("recognises the syllabus codes and keeps unlabelled papers", () => {
    expect(classifyPath("DHS/9476_P1_QP.pdf", "h2-chemistry").file?.level).toBe("H2");
    expect(classifyPath("DHS/9477_P1_QP.pdf", "h2-biology").file?.level).toBe("H2");
    expect(classifyPath("DHS/Prelim P1 QP.pdf", "h2-physics").file).toBeDefined();
  });
  it("still skips H1 and other levels", () => {
    expect(classifyPath("TMJC/TMJC_2026_H1 Chemistry_P1_QP.pdf", "h2-chemistry").skip).toMatch(/H1/);
  });
});
