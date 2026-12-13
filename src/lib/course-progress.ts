import { lessonIndex, lessons } from "./course";
import { getExercise, isSelfRated, matches, practiceModes, type AnswerFormat, type Mode } from "./training";

export const corePractice = ["listen", "words", "roman"] as const;
export const courseResponseLimit = 5000;
export const progressBatchSize = 14;

export type Score = { correct: number; total: number; selfCorrect: number; selfTotal: number };
export type Attempt = { id: string; mode: Mode; level: number; topic?: string; at: string; score: Score };
export type RoundPlan = { id: string; mode: Mode; level: number; topic?: string; ids: string[]; at: string };
export type CourseResponse = { value: string; correct: boolean; format?: AnswerFormat };
export type CourseProgressEvent =
  | { kind: "view" | "complete"; lesson: string; at: string }
  | { kind: "attempt"; attempt: Attempt; at: string }
  | { kind: "round"; round: RoundPlan; at: string }
  | { kind: "answer"; roundId: string; questionId: string; response: CourseResponse; at: string };

export type CourseRound = RoundPlan & {
  answers: Record<string, CourseResponse>;
  score: Score;
  answered: number;
  done: boolean;
  lastActivity: string;
};

export type PracticeStatus = { round?: CourseRound; past?: Attempt; completed: boolean };

const emptyStatus: PracticeStatus = { completed: false };

export function progressKey(event: CourseProgressEvent) {
  switch (event.kind) {
    case "round": return `round:${event.round.id}`;
    case "answer": return `answer:${event.roundId}:${event.questionId}`;
    case "attempt": return `attempt:${event.attempt.id}`;
    default: return `${event.kind}:${event.lesson}`;
  }
}

export function isLockedEvent(event: CourseProgressEvent) {
  return event.kind === "round" || event.kind === "answer";
}

function validId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value);
}

function validRoundContext(record: { id: string; mode: Mode; level: number; topic?: string; at: string }, at: string) {
  return validId(record.id) && record.at === at && Object.hasOwn(practiceModes, record.mode)
    && Number.isInteger(record.level) && record.level >= 0 && record.level < 7
    && (record.topic === undefined || lessonIndex.get(record.topic)?.level === record.level);
}

export function validProgress(raw: unknown): raw is CourseProgressEvent {
  if (!raw || typeof raw !== "object") return false;
  const event = raw as CourseProgressEvent;
  if (typeof event.at !== "string" || event.at.length !== 24 || !Number.isFinite(Date.parse(event.at)) || new Date(event.at).toISOString() !== event.at) return false;
  switch (event.kind) {
    case "view":
    case "complete":
      return lessonIndex.has(event.lesson);
    case "round": {
      const round = event.round;
      if (!round || !validRoundContext(round, event.at) || !Array.isArray(round.ids) || round.ids.length < 1
        || round.ids.length > (round.mode === "exam" ? 15 : 10) || new Set(round.ids).size !== round.ids.length) return false;
      return round.ids.every((id) => {
        const item = getExercise(id);
        return item?.lesson.level === round.level && (round.topic === undefined || item.lesson.id === round.topic)
          && (round.mode === "mixed" || round.mode === "exam" || item.skill === round.mode);
      });
    }
    case "answer": {
      const response = event.response;
      const exercise = getExercise(event.questionId);
      if (!validId(event.roundId) || !exercise || !response || typeof response.value !== "string"
        || response.value.length > courseResponseLimit || typeof response.correct !== "boolean"
        || ![undefined, "hangul", "roman"].includes(response.format)) return false;
      if (response.format === "roman" && !exercise.roman) return false;
      return isSelfRated(exercise) || response.correct === matches(exercise, response.value, response.format);
    }
    case "attempt": {
      const attempt = event.attempt;
      const score = attempt?.score;
      return !!score && validRoundContext(attempt, event.at)
        && [score.correct, score.total, score.selfCorrect, score.selfTotal].every((n) => Number.isInteger(n) && n >= 0 && n <= 15)
        && score.correct <= score.total && score.selfCorrect <= score.selfTotal
        && score.total + score.selfTotal > 0 && score.total + score.selfTotal <= 15;
    }
    default:
      return false;
  }
}

export function courseScore(ids: string[], answers: Record<string, CourseResponse>) {
  const score: Score = { correct: 0, total: 0, selfCorrect: 0, selfTotal: 0 };
  for (const id of ids) {
    const exercise = getExercise(id);
    const answer = answers[id];
    if (!exercise || !answer) continue;
    if (isSelfRated(exercise)) {
      score.selfCorrect += Number(answer.correct);
      score.selfTotal++;
    } else {
      score.correct += Number(answer.correct);
      score.total++;
    }
  }
  return score;
}

export function summarizeProgress(events: CourseProgressEvent[]) {
  const visited = new Set<string>();
  const attempts = new Map<string, Attempt>();
  const plans = new Map<string, RoundPlan>();
  const replies = new Map<string, Map<string, { response: CourseResponse; at: string }>>();
  let latest: { lesson: string; at: string } | undefined;
  for (const event of events) {
    switch (event.kind) {
      case "attempt":
        attempts.set(event.attempt.id, event.attempt);
        break;
      case "round":
        if (!plans.has(event.round.id)) plans.set(event.round.id, event.round);
        break;
      case "answer": {
        const answers = replies.get(event.roundId) ?? new Map();
        if (!answers.has(event.questionId)) answers.set(event.questionId, event);
        replies.set(event.roundId, answers);
        break;
      }
      default:
        visited.add(event.lesson);
        if (!latest || event.at > latest.at) latest = { lesson: event.lesson, at: event.at };
    }
  }

  const rounds = new Map<string, CourseRound>();
  const topicModes = new Map<string, PracticeStatus>();
  function status(lesson: string, mode: Mode) {
    const key = `${lesson}:${mode}`;
    let result = topicModes.get(key);
    if (!result) {
      result = { completed: false };
      topicModes.set(key, result);
    }
    return result;
  }
  for (const plan of plans.values()) {
    const answers: Record<string, CourseResponse> = {};
    let lastActivity = plan.at;
    for (const id of plan.ids) {
      const item = replies.get(plan.id)?.get(id);
      if (!item) continue;
      answers[id] = item.response;
      if (item.at > lastActivity) lastActivity = item.at;
    }
    const score = courseScore(plan.ids, answers);
    const answered = score.total + score.selfTotal;
    const done = answered === plan.ids.length;
    const round = { ...plan, answers, score, answered, done, lastActivity };
    rounds.set(plan.id, round);
    if (done) {
      const previous = attempts.get(plan.id);
      attempts.set(plan.id, { id: plan.id, mode: plan.mode, level: plan.level, topic: plan.topic, at: previous?.at ?? lastActivity, score });
    }
    if (!plan.topic) continue;
    const mode = status(plan.topic, plan.mode);
    if (!mode.round || round.lastActivity > mode.round.lastActivity) mode.round = round;
    if (done) mode.completed = true;
  }
  for (const attempt of attempts.values()) {
    if (!attempt.topic) continue;
    const mode = status(attempt.topic, attempt.mode);
    if (!mode.past || attempt.at > mode.past.at) mode.past = attempt;
    mode.completed = true;
  }
  function practice(lesson: string, mode: Mode) { return topicModes.get(`${lesson}:${mode}`) ?? emptyStatus; }
  function completedModes(lesson: string) { return corePractice.filter((mode) => practice(lesson, mode).completed).length; }

  const completed = new Set(lessons.filter((lesson) => completedModes(lesson.id) === corePractice.length).map((lesson) => lesson.id));
  return {
    completed, visited, rounds, practice, completedModes,
    attempts: [...attempts.values()].sort((a, b) => b.at.localeCompare(a.at)),
    unfinished: [...rounds.values()].filter((round) => !round.done).sort((a, b) => b.lastActivity.localeCompare(a.lastActivity)),
    latestLesson: latest?.lesson,
  };
}
