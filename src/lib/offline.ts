"use client";
import { loadShard, questionAssetUrls } from "@/lib/bank";
import type { SubjectId } from "@/lib/types";
import { getSubjectId } from "@/subjects/current";

/** Per-topic offline download via the service worker (public/sw.js). */
export async function swReady(): Promise<ServiceWorker | null> {
  if (!("serviceWorker" in navigator)) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return reg?.active ?? null;
}

/**
 * Offline-cache key of a shard. Physics keeps its bare shard id (caches downloaded before multi-subject support stay
 * valid); other subjects are prefixed so e.g. their "_unclassified" shards do not share a cache.
 */
export const topicKey = (subject: SubjectId, shard: string) => (subject === "h2-physics" ? shard : `${subject}:${shard}`);

export async function cachedTopics(): Promise<Set<string>> {
  if (typeof caches === "undefined") return new Set();
  return new Set((await caches.keys()).filter((k) => k.startsWith("otg-topic-")).map((k) => k.slice("otg-topic-".length)));
}

export async function downloadTopic(shard: string, onProgress: (done: number, total: number) => void, subject: SubjectId = getSubjectId()): Promise<{ failed: number }> {
  const sw = await swReady();
  if (!sw) throw new Error("Offline downloads need the installed app (service worker not active; it runs in production builds only).");
  const data = await loadShard(shard, subject);
  const urls = [...new Set([`/bank/${subject}/${shard}.json`, ...data.questions.flatMap(questionAssetUrls)])];
  const key = topicKey(subject, shard);
  return new Promise((resolve, reject) => {
    const workers = navigator.serviceWorker;
    const cleanup = () => {
      clearTimeout(timeout);
      workers.removeEventListener("message", onMsg);
    };
    const stalled = () => {
      cleanup();
      reject(new Error("Download stopped responding. Try again."));
    };
    let timeout = setTimeout(stalled, 60_000);
    const onMsg = (e: MessageEvent) => {
      const m = e.data;
      if (m?.shard !== key) return;
      if (m.type === "topic-progress") {
        clearTimeout(timeout);
        timeout = setTimeout(stalled, 60_000);
        onProgress(m.done, m.total);
      }
      if (m.type === "topic-done") {
        cleanup();
        resolve({ failed: m.failed });
      }
    };
    workers.addEventListener("message", onMsg);
    try {
      sw.postMessage({ type: "cache-topic", shard: key, urls });
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}

export async function dropTopic(shard: string, subject: SubjectId = getSubjectId()) {
  if (typeof caches !== "undefined") await caches.delete(`otg-topic-${topicKey(subject, shard)}`);
}

/** Keep the current quiz playable offline (replaces the previous quiz cache). */
export async function cacheQuizAssets(urls: string[]) {
  const sw = await swReady();
  sw?.postMessage({ type: "cache-quiz", urls });
}
