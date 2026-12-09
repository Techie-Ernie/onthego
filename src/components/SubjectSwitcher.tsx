"use client";
import { SUBJECT_LIST } from "@/subjects";
import { setSubjectId, useSubjectId } from "@/subjects/current";

/** Segmented control for the subject being practised. Progress, bookmarks and review cards are kept per subject. */
export function SubjectSwitcher({ className = "" }: { className?: string }) {
  const current = useSubjectId();
  return (
    <div role="radiogroup" aria-label="Subject" className={`grid grid-cols-3 gap-1 rounded-lg border border-line p-1 ${className}`}>
      {SUBJECT_LIST.map((s) => {
        const on = s.id === current;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setSubjectId(s.id)}
            className={`tap-target rounded-md px-2 text-[15px] font-medium transition-colors ${on ? "bg-ink text-bg" : "text-muted hover:text-ink"}`}
          >
            {s.shortName}
          </button>
        );
      })}
    </div>
  );
}
