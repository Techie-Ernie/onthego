"use client";
import { useSubject } from "@/subjects/current";

/** Logo row and headline; the subject name and code follow the active subject. */
export function HomeHeader() {
  const subject = useSubject();
  return (
    <>
      <header className="flex items-center justify-between pt-2">
        <span className="flex items-center gap-2 text-[20px] font-medium tracking-tight">
          <span aria-hidden="true" className="inline-block h-3 w-3 rounded-full bg-action" />
          onthego
        </span>
        <span className="label">{subject.name} · {subject.code}</span>
      </header>
      <section className="flex flex-col gap-3">
        <h1 className="text-[32px] leading-tight">Ten questions before your stop.</h1>
        <p className="measure text-ink-2">
          Short {subject.name} MCQ quizzes from real JC prelim papers. Pick a chapter and a length, then go. Downloaded topics work offline.
        </p>
      </section>
    </>
  );
}
