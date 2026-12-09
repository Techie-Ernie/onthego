import physics from "./h2-physics.topics.json";
import chemistry from "./h2-chemistry.topics.json";
import biology from "./h2-biology.topics.json";
import type { SubjectId } from "@/lib/types";

export interface TopicLite {
  id: string;
  number: number;
  name: string;
  sectionId: string;
  outcomes: Record<string, string>;
}
export interface SectionLite {
  id: string;
  name: string;
  topicIds: string[];
}

interface SubjectTopics {
  sections: SectionLite[];
  topics: TopicLite[];
}

const DATA: Record<SubjectId, SubjectTopics> = {
  "h2-physics": physics as unknown as SubjectTopics,
  "h2-chemistry": chemistry as unknown as SubjectTopics,
  "h2-biology": biology as unknown as SubjectTopics,
};

export const sectionsFor = (subject: SubjectId): SectionLite[] => DATA[subject].sections;
export const topicsFor = (subject: SubjectId): TopicLite[] => DATA[subject].topics;
/** Chapter ids in syllabus order. */
export const chapterOrder = (subject: SubjectId): string[] => DATA[subject].sections.flatMap((s) => s.topicIds);

/**
 * Every subject's topics by id. Topic ids are unique across subjects (checked in subjects.test.ts), so a lookup works
 * for any attempt or question regardless of which subject is active.
 */
export const TOPIC_BY_ID: Record<string, TopicLite> = Object.fromEntries(
  (Object.keys(DATA) as SubjectId[]).flatMap((s) => DATA[s].topics.map((t) => [t.id, t] as const)),
);
export const topicName = (id: string | null | undefined) => (id ? TOPIC_BY_ID[id]?.name ?? id : "Unclassified");
