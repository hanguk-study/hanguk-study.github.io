import { useCallback, useEffect, useState } from "react";
import { applyEvent, type Round, type RoundEvent } from "../lib/practice";

/** Pronunciation practice history lives on this device (localStorage). */
export const historyKey = "hangul.practice.history.v1";

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const newestFirst = (list: Round[]) => [...list].sort((a, b) => b.startedAt.localeCompare(a.startedAt));

function loadSaved(): Round[] {
  const saved = readLocal<unknown>(historyKey, []);
  return Array.isArray(saved) ? saved as Round[] : [];
}

export function useRecords() {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [status, setStatus] = useState<"loading" | "saved" | "temporary">("loading");

  useEffect(() => {
    setRounds(newestFirst(loadSaved()));
    setStatus("saved");
    function refresh(event: StorageEvent) { if (event.key === historyKey) setRounds(newestFirst(loadSaved())); }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const record = useCallback((event: RoundEvent) => {
    const stamp = (list: Round[]) => {
      const next = applyEvent(list, event);
      const answer = event.answer;
      if (!answer) return next;
      const submittedAt = new Date().toISOString();
      return next.map((round) => round.id === event.round.id && round.answers[answer.questionId]?.submittedAt === round.startedAt
        && !list.find((old) => old.id === round.id)?.answers[answer.questionId]
        ? { ...round, answers: { ...round.answers, [answer.questionId]: { ...round.answers[answer.questionId], submittedAt } } }
        : round);
    };
    const saved = newestFirst(stamp(loadSaved()));
    setStatus(writeLocal(historyKey, saved) ? "saved" : "temporary");
    setRounds((previous) => newestFirst(stamp(previous)));
  }, []);

  return { rounds, record, status };
}
