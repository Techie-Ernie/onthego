"use client";
import { useSyncExternalStore } from "react";
import type { SubjectId } from "@/lib/types";
import { DEFAULT_SUBJECT_ID, isSubjectId, subjectConfig, type SubjectConfig } from "./index";

/**
 * The subject the student is currently practising. Kept in localStorage (read synchronously so non-React code such as
 * the bank loader can use it) and exposed as a React external store so every screen follows a switch immediately.
 */
const KEY = "otg-subject";
const listeners = new Set<() => void>();

export function getSubjectId(): SubjectId {
  if (typeof window === "undefined") return DEFAULT_SUBJECT_ID;
  try {
    const v = localStorage.getItem(KEY);
    return isSubjectId(v) ? v : DEFAULT_SUBJECT_ID;
  } catch {
    return DEFAULT_SUBJECT_ID;
  }
}

export function setSubjectId(id: SubjectId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* storage unavailable (private mode): the switch lasts until reload */
    memory = id;
  }
  emit();
}

let memory: SubjectId | null = null;
const read = (): SubjectId => (memory && !hasStored() ? memory : getSubjectId());
function hasStored() {
  try {
    return isSubjectId(localStorage.getItem(KEY));
  } catch {
    return false;
  }
}

function emit() {
  for (const l of listeners) l();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSubjectId(): SubjectId {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_SUBJECT_ID);
}

export function useSubject(): SubjectConfig {
  return subjectConfig(useSubjectId());
}
