import { useCallback, useEffect, useState } from "react";
import { isLockedEvent, progressKey, validProgress, type CourseProgressEvent } from "../lib/course-progress";
import { readLocal, writeLocal } from "./use-records";

/** All course progress lives on this device (localStorage). */
export const courseKey = "korean.course.events.v1";

function merge(...groups: CourseProgressEvent[][]) {
  const result = new Map<string, CourseProgressEvent>();
  for (const group of groups) {
    for (const event of group) {
      const key = progressKey(event);
      const previous = result.get(key);
      if (!previous || (!isLockedEvent(previous) && previous.at <= event.at)) result.set(key, event);
    }
  }
  return [...result.values()];
}

function loadSaved() {
  const saved = readLocal<unknown>(courseKey, []);
  return Array.isArray(saved) ? saved.filter(validProgress) : [];
}

export function useCourse() {
  const [events, setEvents] = useState<CourseProgressEvent[]>([]);
  const [stored, setStored] = useState(true);

  useEffect(() => {
    setEvents(loadSaved());
    // Another tab of the app changed progress.
    function refresh(event: StorageEvent) { if (event.key === courseKey) setEvents(loadSaved()); }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const record = useCallback((value: CourseProgressEvent | CourseProgressEvent[]) => {
    const changes = Array.isArray(value) ? value : [value];
    const next = merge(loadSaved(), changes);
    setStored(writeLocal(courseKey, next));
    setEvents((current) => merge(current, changes));
  }, []);

  return { events, record, stored };
}
