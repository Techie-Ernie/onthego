# onthego

Mobile-first H2 Physics (9478), H2 Chemistry (9476) and H2 Biology (9477) MCQ practice built from real JC prelim papers. Short, targeted quizzes that work offline. The app, bank and pipeline are subject-aware: switch subject on the home screen or in Settings. See docs/FUTURE.md for what is next.

- Plan and data model: `docs/PLAN.md`
- Source/copyright situation: `docs/CONTENT-NOTICE.md` (keep this repo private)
- grail-wrapper source survey: `docs/GRAIL.md`

## Layout

| Path | What |
|---|---|
| `src/` | Next.js app (App Router, TypeScript, Tailwind v4, KaTeX) |
| `src/lib/types.ts` | the shared data model (app + pipeline) |
| `src/subjects/` | subject config (question types, paper shape, id prefix), the active-subject store, per-subject topic lists |
| `syllabus/h2-<subject>.json` | taxonomies built from the SEAB 2026 syllabus PDFs: 9478 Physics, 9476 Chemistry, 9477 Biology (regenerate the client copies in `src/subjects/*.topics.json` with `node scripts/gen-topics.mjs`) |
| `pipeline/` | offline ingestion (never shipped). `pipeline/cache/` is gitignored |
| `data/bank/<subject>/` | the built question bank (index + per-topic shards), committed. Chemistry and Biology start empty |
| `data/overrides/<subject>.json` | review-queue corrections, committed, survive reruns |
| `data/ingest-report.json` | counts, render modes, failures, low-confidence items, image-bank size (Physics; the others write `ingest-report.<subject>.json`) |
| `public/q-assets/` | WebP crops per subject/topic, content-hashed, committed |
| `public/sw.js` | service worker (app shell + per-topic offline caches) |

## Subjects

| Subject | Id | SEAB code | Question ids | Paper 1 |
|---|---|---|---|---|
| H2 Physics | `h2-physics` | 9478 | `<school>-<year>-<exam>-p1-qN` (no prefix: they predate multi-subject support) | 30 MCQs, 1 h |
| H2 Chemistry | `h2-chemistry` | 9476 | `chem-…` | 30 MCQs, 1 h (5-8 multiple completion) |
| H2 Biology | `h2-biology` | 9477 | `bio-…` | 30 MCQs, 1 h |

Everything is scoped by subject: bank, assets (`public/q-assets/<subject>/`), classifications, explanations, overrides, transcriptions, extract caches, offline caches, and the student's progress (attempts, review cards and bookmarks are filtered by the subject in the question id). Chemistry formulae and equations render with KaTeX + mhchem (`$\ce{H2SO4}$`).

Chemistry has 22 chapters: Organic Chemistry is split into its syllabus sub-sections 11.1-11.10. Biology has only 4 Core Ideas and 2 Extension Topics, so each is split into chapters by consecutive learning outcomes (outcome ids keep the syllabus letter, e.g. `enzymes.p`). Syllabus notes explain this in `syllabus/h2-chemistry.json` and `syllabus/h2-biology.json`.

## Running the pipeline

Needs Node 22+ and poppler (`pdftotext`, `pdftoppm`). The papers folder defaults to `./Other JC Prelim 2026` for Physics and `./Other JC Prelim 2026 - Chemistry` / `- Biology` for the others (all gitignored); override with `LOCAL_PAPERS=/path`. A folder holding several subjects works too: a path that names a different subject or syllabus code is skipped. Pick the subject with `--subject physics|chemistry|biology` (or `ONTHEGO_SUBJECT`); the default is Physics.

```bash
npm install
npm run pipeline -- all            # discover + pair + split + crop + answers, then build the bank (Physics)
npm run pipeline -- all --subject chemistry
npm run pipeline -- all --subject biology
npm run pipeline -- ingest --force # re-extract everything (otherwise cached per PDF hash)
npm run pipeline -- ingest --only RI
npm run pipeline -- build          # re-merge extracts + classifications + overrides → data/bank
npm test                           # pairing, key parsing, splitting, option/figure association, dedupe
```

Stages:

1. **discover/pair** (`discover.ts`, `pair.ts`): classify every PDF by folder/filename (school, year, exam, level, paper, QP vs key) and pair QP ↔ key by `school|year|exam|paper`. Unpaired files are logged.
2. **extract** (`split.ts`, `keys.ts`, `crops.ts`, `extract.ts`): MuPDF structured text + vector/image boxes → question regions (multi-page aware, shared preambles copied to each question), A–D option layout (list/row/2×2 grid/table), figures, text confidence → render mode. Pages are rendered by poppler at 216 dpi and cropped to WebP. The answer key is parsed with several independent strategies that must agree; disagreements are flagged, never guessed.
3. **build** (`build.ts`): dedupe (trigram Jaccard + image dHash; same-paper pairs never merge; different answers never merge), apply classifications/explanations/overrides, write shards and assets, write the ingest report.

### Rendering policy

- `text`: stem and options are clean text (LaTeX for super/subscripts).
- `mixed`: clean text plus cropped figures placed where they appeared.
- image options: when options are graphs/diagrams, each option is cropped separately and shown as a tappable 2×2 grid.
- `image`: whenever text confidence is low (symbol fonts, stacked fractions, tables, unmapped glyphs, missing labels), the whole question is a high-DPI crop with A–D buttons below. A wrong rendering is worse than an ugly one.

### Review queue

`npm run dev`, then open <http://localhost:3000/admin/review> (dev only; every admin route 404s in production). Left: the original PDF crop. Right: exactly what a student sees with the key highlighted. Actions write to `data/overrides/h2-physics.json`; press **Rebuild bank** to apply. The **Sample of 10** tab covers the risky cases.

## Classification and explanations (no API key)

Nothing calls a model API. Batches are prepared by the pipeline and run by local agents: Claude Code subagents or the Codex CLI.

```bash
npm run pipeline -- agent-key-batches --subject chemistry   # one batch per 20 questions, with each paper's answer-key pages attached
ONTHEGO_SUBJECT=chemistry pipeline/codex-all.sh 4   # run every batch without output through `codex exec`, 4 at a time
pipeline/codex-batch.sh kb-07                # or a single batch
npm run pipeline -- agent-import --subject chemistry   # validate + merge into data/classifications, data/explanations, data/transcriptions
npm run pipeline -- build
```

The rules for agents are in `pipeline/agent-instructions-key.md`:

- **Answers always come from the school's answer key.** The agent also solves the question independently, but only to check the key. A disagreement flags the question (`explanation-disagrees-with-key`) for the review queue; it never changes the answer.
- **Explanations come from the school's worked solution.** The agent rewrites it cleanly in LaTeX. Only when a key has no working does the agent write its own (`source: "generated"`), and the app labels which kind each explanation is.
- The agent also assigns: chapter, secondary chapters, learning outcomes, question types, difficulty 1–5 and the misconception the distractors target. For image-mode questions it writes a transcription, used for search.

Outputs land in `data/agent-output/*.json`, which is committed so a rerun never has to redo agent work.

## Running the app

```bash
npm run dev     # copies data/bank → public/bank, then next dev
npm run build && npm start
```

## Deploying (Vercel)

```bash
vercel link --project onthego     # once
vercel --prod
```

Nothing secret is needed, at runtime or in the pipeline. `.vercelignore` keeps the source PDFs, zip and pipeline caches out of the upload (the 100 MB limit). Enable Vercel Analytics in the dashboard (privacy-friendly, no personal data).
