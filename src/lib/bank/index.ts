"use client";
import type { BankIndex, BankShard, Question, QuestionIndexEntry, SubjectId } from "@/lib/types";
import { subjectOfQid } from "@/subjects";
import { getSubjectId } from "@/subjects/current";

/**
 * Bank access. The slim index (filters, counts, search) is always loaded; full questions live in per-topic shards
 * fetched on demand. Both are static files under /bank/<subject>/, cached by the service worker.
 * Everything is keyed by subject so switching subject never serves another subject's questions.
 */
const shardCache = new Map<string, Promise<BankShard>>();
const indexCache = new Map<SubjectId, Promise<BankIndex>>();

export function loadIndex(subject: SubjectId = getSubjectId()): Promise<BankIndex> {
  let p = indexCache.get(subject);
  if (!p) {
    p = fetch(`/bank/${subject}/index.json`).then((r) => {
      if (!r.ok) throw new Error(`bank index ${r.status}`);
      return r.json() as Promise<BankIndex>;
    });
    p.catch(() => indexCache.delete(subject));
    indexCache.set(subject, p);
  }
  return p;
}

export function loadShard(shard: string, subject: SubjectId = getSubjectId()): Promise<BankShard> {
  const key = `${subject}/${shard}`;
  if (!shardCache.has(key)) {
    const p = fetch(`/bank/${subject}/${shard}.json`).then((r) => {
      if (!r.ok) throw new Error(`shard ${shard} ${r.status}`);
      return r.json() as Promise<BankShard>;
    });
    p.catch(() => shardCache.delete(key));
    shardCache.set(key, p);
  }
  return shardCache.get(key)!;
}

/**
 * Full questions for ids, in the given order. Loads only the shards needed. Each id is looked up in the bank of the
 * subject its id belongs to, so a list may mix subjects (an index, if given, is reused for its own subject).
 */
export async function getQuestions(ids: string[], index?: BankIndex): Promise<Question[]> {
  const subjects = [...new Set(ids.map(subjectOfQid))];
  const indexes = new Map(await Promise.all(subjects.map(async (s) => [s, index?.subject === s ? index : await loadIndex(s)] as const)));
  const shardOf = new Map([...indexes.values()].flatMap((idx) => idx.questions.map((q) => [q.id, `${idx.subject}\n${q.shard}`] as const)));
  const shards = new Set(ids.map((id) => shardOf.get(id)).filter(Boolean) as string[]);
  const loaded = await Promise.all([...shards].map((k) => loadShard(k.split("\n")[1], k.split("\n")[0] as SubjectId)));
  const all = new Map(loaded.flatMap((s) => s.questions.map((q) => [q.id, q] as const)));
  return ids.map((id) => all.get(id)).filter(Boolean) as Question[];
}

/** Every image URL a question needs (for prefetch / offline caching). */
export function questionAssetUrls(q: Question): string[] {
  return [q.stemImage?.src, ...q.figures.map((f) => f.src), ...q.options.map((o) => o.image?.src)].filter(Boolean) as string[];
}

export const publishedOnly = (qs: QuestionIndexEntry[]) => qs.filter((q) => q.status === "published");
