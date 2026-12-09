import type { SubjectId } from "@/lib/types";

export interface QuestionTypeDef {
  id: string;
  name: string;
  short: string;
  description: string;
}

export interface SubjectConfig {
  id: SubjectId;
  name: string;
  shortName: string;
  code: string;
  tagline: string;
  /** relative to /syllabus; loaded at build time */
  syllabusFile: string;
  /** prefix of every question id in this subject's bank ("" for Physics, whose ids predate multi-subject support) */
  idPrefix: string;
  questionTypes: QuestionTypeDef[];
  /** typical MCQ paper length, used by pipeline sanity checks */
  mcqPaper: { name: string; questions: number; minutesPerQuestion: number };
  /** words the pipeline looks for in folder/file names and covers to recognise this subject's papers */
  paperHints: { names: RegExp; codes: RegExp; /** syllabus codes of the old, pre-2017 syllabus, whose papers do not fit this bank's taxonomy */ oldCodes: RegExp };
}

export const H2_PHYSICS_TYPES: QuestionTypeDef[] = [
  { id: "quantitative", name: "Quantitative", short: "Calc", description: "Direct calculation or formula substitution" },
  { id: "multi-step", name: "Multi-step quantitative", short: "Multi-step", description: "Chained calculations or derivations" },
  { id: "proportionality", name: "Proportionality / ratio", short: "Ratio", description: "What happens to X if Y is doubled" },
  { id: "conceptual", name: "Qualitative / conceptual", short: "Concept", description: "Explain the physics, no numbers" },
  { id: "graph", name: "Graph / data interpretation", short: "Graph", description: "Reading or sketching graphs and data" },
  { id: "diagram", name: "Diagram-based", short: "Diagram", description: "Circuits, ray/wave diagrams, free-body, field lines" },
  { id: "statements", name: "Statement evaluation", short: "Statements", description: "Which of the following are correct (1, 2, 3 style)" },
  { id: "recall", name: "Memorisation / recall", short: "Recall", description: "Definitions, laws, standard facts" },
  { id: "practical", name: "Experimental / practical", short: "Practical", description: "Measurement, uncertainties, apparatus, accuracy" },
  { id: "application", name: "Application / unfamiliar context", short: "Application", description: "Novel scenarios" },
];

export const H2_CHEMISTRY_TYPES: QuestionTypeDef[] = [
  { id: "quantitative", name: "Quantitative", short: "Calc", description: "Moles, concentrations, pH, enthalpy, Kc/Kp or other direct calculations" },
  { id: "multi-step", name: "Multi-step quantitative", short: "Multi-step", description: "Chained stoichiometry, titration, thermochemical or equilibrium calculations" },
  { id: "structure", name: "Structure / shape / bonding", short: "Structure", description: "Shapes, hybridisation, bond angles, polarity, isomers, skeletal formulae" },
  { id: "mechanism", name: "Organic reaction / mechanism", short: "Mechanism", description: "Predict products, reagents and conditions, curly-arrow mechanisms, synthesis routes" },
  { id: "conceptual", name: "Qualitative / conceptual", short: "Concept", description: "Explain a trend or observation in terms of structure, energetics or kinetics" },
  { id: "graph", name: "Graph / data interpretation", short: "Graph", description: "Rate curves, titration curves, Maxwell-Boltzmann, energy profiles, data tables" },
  { id: "statements", name: "Statement evaluation", short: "Statements", description: "Multiple completion: which of 1, 2, 3 are correct" },
  { id: "recall", name: "Memorisation / recall", short: "Recall", description: "Definitions, laws, standard reagents, colours, tests" },
  { id: "practical", name: "Experimental / practical", short: "Practical", description: "Apparatus, qualitative analysis, separation, titration technique, safety" },
  { id: "application", name: "Application / unfamiliar context", short: "Application", description: "Novel compounds or systems, applying principles to data given" },
];

export const H2_BIOLOGY_TYPES: QuestionTypeDef[] = [
  { id: "recall", name: "Memorisation / recall", short: "Recall", description: "Definitions, structures, names, standard facts" },
  { id: "conceptual", name: "Explain a process / concept", short: "Concept", description: "Why or how something happens, linking structure to function" },
  { id: "data", name: "Data / graph interpretation", short: "Data", description: "Reading graphs, tables and results; identifying trends" },
  { id: "experimental", name: "Experimental design / interpretation", short: "Experiment", description: "Controls, variables, reliability, interpreting experimental outcomes" },
  { id: "diagram", name: "Diagram / micrograph / pathway", short: "Diagram", description: "Cell structures, micrographs, metabolic or signalling pathways, phylogenetic trees" },
  { id: "genetics", name: "Genetics problem", short: "Genetics", description: "Crosses, pedigrees, linkage, epistasis, ratios, Hardy-Weinberg" },
  { id: "quantitative", name: "Calculation", short: "Calc", description: "Magnification, rates, water potential, ratios, chi-squared, allele frequencies" },
  { id: "statements", name: "Statement evaluation", short: "Statements", description: "Which of the following statements are correct" },
  { id: "sequence", name: "Sequence / process order", short: "Sequence", description: "Order of events, flow of molecules or information, cause and effect" },
  { id: "application", name: "Application / unfamiliar context", short: "Application", description: "Novel scenarios, bioethics and real-world contexts" },
];

export const DEFAULT_SUBJECT_ID: SubjectId = "h2-physics";

export const SUBJECTS: Record<SubjectId, SubjectConfig> = {
  "h2-physics": {
    id: "h2-physics",
    name: "H2 Physics",
    shortName: "Physics",
    code: "9478",
    tagline: "Short, targeted H2 Physics MCQ practice from real JC prelim papers. Works offline.",
    syllabusFile: "h2-physics.json",
    idPrefix: "",
    questionTypes: H2_PHYSICS_TYPES,
    mcqPaper: { name: "H2 Paper 1", questions: 30, minutesPerQuestion: 1.5 },
    paperHints: { names: /phy(sics)?/i, codes: /9478|9749/, oldCodes: /9646/ },
  },
  "h2-chemistry": {
    id: "h2-chemistry",
    name: "H2 Chemistry",
    shortName: "Chemistry",
    code: "9476",
    tagline: "Short, targeted H2 Chemistry MCQ practice from real JC prelim papers. Works offline.",
    syllabusFile: "h2-chemistry.json",
    idPrefix: "chem-",
    questionTypes: H2_CHEMISTRY_TYPES,
    // Paper 1 is 30 MCQs in 1 hour
    mcqPaper: { name: "H2 Paper 1", questions: 30, minutesPerQuestion: 2 },
    paperHints: { names: /chem(istry)?/i, codes: /9476|9729/, oldCodes: /9647/ },
  },
  "h2-biology": {
    id: "h2-biology",
    name: "H2 Biology",
    shortName: "Biology",
    code: "9477",
    tagline: "Short, targeted H2 Biology MCQ practice from real JC prelim papers. Works offline.",
    syllabusFile: "h2-biology.json",
    idPrefix: "bio-",
    questionTypes: H2_BIOLOGY_TYPES,
    // Paper 1 is 30 MCQs in 1 hour
    mcqPaper: { name: "H2 Paper 1", questions: 30, minutesPerQuestion: 2 },
    paperHints: { names: /bio(logy)?/i, codes: /9477|9744/, oldCodes: /9648/ },
  },
};

export const SUBJECT_IDS = Object.keys(SUBJECTS) as SubjectId[];
export const SUBJECT_LIST: SubjectConfig[] = SUBJECT_IDS.map((id) => SUBJECTS[id]);

export const isSubjectId = (v: unknown): v is SubjectId => typeof v === "string" && Object.hasOwn(SUBJECTS, v);

export const subjectConfig = (id: string | null | undefined): SubjectConfig => (isSubjectId(id) ? SUBJECTS[id] : SUBJECTS[DEFAULT_SUBJECT_ID]);

/**
 * Which subject a question id belongs to. Ids are `<idPrefix><school>-<year>-<exam>-p<n>-q<n>`; Physics has no prefix,
 * so anything that is not Chemistry or Biology is Physics (this keeps attempts recorded before multi-subject support).
 */
export function subjectOfQid(qid: string): SubjectId {
  for (const s of SUBJECT_LIST) if (s.idPrefix && qid.startsWith(s.idPrefix)) return s.id;
  return "h2-physics";
}

/** Exam pace per question in ms. */
export const paceMs = (id: string | null | undefined) => subjectConfig(id).mcqPaper.minutesPerQuestion * 60_000;
