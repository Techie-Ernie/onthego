"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { BankIndex, SubjectId } from "@/lib/types";
import { loadIndex } from "@/lib/bank";
import { store } from "@/lib/store/store";
import type { Attempt, Bookmark, Settings, SrsCard } from "@/lib/store/schema";
import { isDue } from "@/lib/quiz/srs";
import type { ChapterStat, QStat } from "@/lib/quiz/build";
import { subjectOfQid } from "@/subjects";
import { useSubjectId } from "@/subjects/current";

/** The question bank of the active subject (or of `subject`, when given). Follows subject switches. */
export function useBank(subjectOverride?: SubjectId) {
  const active = useSubjectId();
  const subject = subjectOverride ?? active;
  // Tag what was loaded with its subject so a switch shows "loading" instead of the previous subject's bank.
  const [loaded, setLoaded] = useState<{ subject: SubjectId; index: BankIndex } | null>(null);
  const [failed, setFailed] = useState<SubjectId | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = () => loadIndex(subject).then(
      (result) => { if (!cancelled) { setLoaded({ subject, index: result }); setFailed(null); } },
      () => { if (!cancelled) setFailed(subject); },
    );
    void load();
    window.addEventListener("online", load);
    return () => {
      cancelled = true;
      window.removeEventListener("online", load);
    };
  }, [subject]);
  const index = loaded?.subject === subject ? loaded.index : null;
  const error = failed === subject && !index ? "Couldn’t load the question bank. Reconnect and try again." : null;
  return { index, error, subject };
}

export interface UserData {
  attempts: Attempt[];
  srs: SrsCard[];
  bookmarks: Bookmark[];
  stats: Record<string, QStat>;
  chapters: Record<string, ChapterStat>;
  dueCount: number;
}

/** With `subject`, only that subject's attempts, review cards and bookmarks count (question ids carry their subject). */
export function deriveUserData(allAttempts: Attempt[], allSrs: SrsCard[], allBookmarks: Bookmark[], now = Date.now(), subject?: SubjectId): UserData {
  const mine = (qid: string) => !subject || subjectOfQid(qid) === subject;
  const attempts = subject ? allAttempts.filter((a) => mine(a.qid)) : allAttempts;
  const srs = subject ? allSrs.filter((c) => mine(c.qid)) : allSrs;
  const bookmarks = subject ? allBookmarks.filter((b) => mine(b.qid)) : allBookmarks;
  const stats: Record<string, QStat> = {};
  const chapters: Record<string, ChapterStat> = {};
  for (const a of [...attempts].sort((x, y) => x.at - y.at)) {
    const s = (stats[a.qid] ??= { seen: 0, wrong: 0 });
    s.seen++;
    if (!a.correct) s.wrong++;
    s.lastCorrect = a.correct;
    if (a.chapter) {
      const c = (chapters[a.chapter] ??= { attempts: 0, correct: 0 });
      c.attempts++;
      if (a.correct) c.correct++;
    }
  }
  for (const b of bookmarks) (stats[b.qid] ??= { seen: 0, wrong: 0 }).bookmarked = true;
  let dueCount = 0;
  for (const c of srs)
    if (isDue(c, now)) {
      (stats[c.qid] ??= { seen: 0, wrong: 0 }).due = true;
      dueCount++;
    }
  return { attempts, srs, bookmarks, stats, chapters, dueCount };
}

/** The student's progress in the active subject (or `subjectOverride`). Other subjects' history is kept but not shown. */
export function useUserData(subjectOverride?: SubjectId) {
  const active = useSubjectId();
  const subject = subjectOverride ?? active;
  const [raw, setRaw] = useState<{ attempts: Attempt[]; srs: SrsCard[]; bookmarks: Bookmark[]; at: number } | null>(null);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const s = store();
      const [attempts, srs, bookmarks] = await Promise.all([s.listAttempts(), s.listSrs(), s.listBookmarks()]);
      setRaw({ attempts, srs, bookmarks, at: Date.now() });
      setError("");
    } catch {
      setError("Couldn’t load your progress on this device.");
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  const data = useMemo(() => (raw ? deriveUserData(raw.attempts, raw.srs, raw.bookmarks, raw.at, subject) : null), [raw, subject]);
  return { data, refresh, error };
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    store().getSettings().then(setSettings, () => setError("Couldn’t load settings on this device."));
  }, []);
  const save = useCallback(async (p: Partial<Settings>) => setSettings(await store().saveSettings(p)), []);
  return { settings, save, error };
}

/** Index entries by id, memoised. */
export function useIndexMap(index: BankIndex | null) {
  return useMemo(() => new Map((index?.questions ?? []).map((q) => [q.id, q])), [index]);
}
