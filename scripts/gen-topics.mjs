// Slim client-side syllabus (names/sections/outcome texts) generated from syllabus/<subject>.json.
// Usage: node scripts/gen-topics.mjs            (all subjects)
//        node scripts/gen-topics.mjs h2-biology (one subject)
import fs from "node:fs";

const ALL = ["h2-physics", "h2-chemistry", "h2-biology"];
const subjects = process.argv.length > 2 ? process.argv.slice(2) : ALL;

for (const subject of subjects) {
  const s = JSON.parse(fs.readFileSync(`syllabus/${subject}.json`, "utf8"));
  const out = {
    sections: s.sections.map(({ id, name, topicIds }) => ({ id, name, topicIds })),
    topics: s.topics.map(({ id, number, name, sectionId, outcomes }) => ({ id, number, name, sectionId, outcomes: Object.fromEntries(outcomes.map((o) => [o.id, o.text])) })),
  };
  fs.writeFileSync(`src/subjects/${subject}.topics.json`, JSON.stringify(out));
  console.log(subject, "topics:", out.topics.length);
}
