import { getQuestion, questions, type Question, type Rule } from "./bank";

export const modes = {
  focus: "第 12 课强化",
  mixed: "随机混合复习",
  exam: "第 12 课结课测验",
  lesson: "分课练习",
  retry: "错题重练",
};

export type Mode = keyof typeof modes;
export type Submission = { original: string[]; submittedAt: string };
export type Round = {
  id: string;
  mode: Mode;
  title: string;
  questionIds: string[];
  startedAt: string;
  answers: Record<string, Submission>;
};
export type RoundEvent = { round: Omit<Round, "answers">; answer?: { questionId: string; original: string[] } };

export function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase()
    .replace(/ŏ/g, "eo").replace(/ŭ/g, "eu")
    .replace(/[\s\p{Pd}'’ʼ·.]/gu, "");
}

export function evaluate(question: Question, original: string[]) {
  return question.parts.map((part, i) => {
    if (question.kind === "hand") return original[i] === "correct";
    const typed = normalize(original[i] ?? "");
    return !!typed && [part.answer, ...part.aliases].some((form) => normalize(form) === typed);
  });
}

export function validSubmission(question: Question, original: unknown): original is string[] {
  if (!Array.isArray(original) || original.length !== question.parts.length) return false;
  return original.every((value) => typeof value === "string" && value.length <= 100 && (
    question.kind === "hand" ? value === "correct" || value === "incorrect" : !!normalize(value)
  ));
}

export function tally(round: Round) {
  let correct = 0;
  let answered = 0;
  let parts = 0;
  let goodParts = 0;
  let answeredParts = 0;
  for (const id of round.questionIds) {
    const question = getQuestion(id);
    if (!question) continue;
    parts += question.parts.length;
    const response = round.answers[id];
    if (!response) continue;
    const results = evaluate(question, response.original);
    answered++;
    answeredParts += results.length;
    correct += Number(results.every(Boolean));
    goodParts += results.filter(Boolean).length;
  }
  return { correct, answered, parts, goodParts, answeredParts, total: round.questionIds.length, complete: answered === round.questionIds.length };
}

function shuffle<T>(items: T[]) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

const lesson12 = questions.filter((q) => q.lesson === 12 && q.kind === "sound");
const plain12 = lesson12.filter((q) => q.id.startsWith("l12-"));

export function draw(mode: Mode, lesson?: number, retryIds: string[] = []) {
  if (mode === "retry") return [...new Set(retryIds)].filter(getQuestion).slice(0, 10);
  if (mode === "lesson") {
    const eligible = questions.filter((q) => q.lesson === lesson);
    const hand = shuffle(eligible.filter((q) => q.kind === "hand")).slice(0, 1);
    return shuffle([...shuffle(eligible.filter((q) => q.kind !== "hand")).slice(0, 10 - hand.length), ...hand]).map((q) => q.id);
  }
  if (mode === "mixed") {
    const otherLessons = shuffle(Array.from({ length: 11 }, (_, index) => index + 1)).slice(0, 8);
    const earlier = otherLessons.map((number) => shuffle(questions.filter((q) => q.lesson === number && q.kind !== "hand"))[0]);
    return shuffle([...earlier, ...shuffle(lesson12).slice(0, 2)]).map((q) => q.id);
  }
  if (mode === "exam") {
    const coverage: Rule[] = ["nasal", "nasal", "liquid", "liquid", "hiss", "drop", "tense", "palatal", "linking"];
    const selected = ["capstone-core", "switch-four"];
    for (const rule of coverage) {
      const next = shuffle(plain12.filter((q) => q.parts[0].rule === rule && !selected.includes(q.id)))[0];
      selected.push(next.id);
    }
    selected.push(...shuffle(plain12.filter((q) => q.parts[0].rule === "aspiration")).slice(0, 3).map((q) => q.id));
    selected.push(shuffle(["switch-one", "contrast-eat", "switch-two"])[0]);
    return shuffle(selected);
  }
  const core: string[] = [];
  const coverage: Rule[] = ["aspiration", "aspiration", "nasal", "liquid", "hiss", "drop", "tense"];
  for (const rule of coverage) {
    const next = shuffle(plain12.filter((q) => q.parts[0].rule === rule && !core.includes(q.id)))[0];
    core.push(next.id);
  }
  return ["target-read", "target-wide", ...shuffle(core).slice(0, 6), "contrast-read", "contrast-wide"];
}

export type Mistake = { id: string; prompt: string; lesson: number; original: string; rule: Rule; count: number; pending: boolean; time: string };

export function mistakeKey(question: Question, i: number) {
  const part = question.parts[i];
  const lookup: Record<string, string> = { 읽히다: "target-read", 넓히면: "target-wide" };
  if (question.kind === "sound" && question.lesson === 12 && lookup[part.prompt]) return lookup[part.prompt];
  if (question.parts.length === 1) return question.id;
  return `${question.id}#${i}`;
}

export function collectMistakes(rounds: Round[]) {
  const mistakes = new Map<string, Mistake>();
  const submitted = rounds.flatMap((round) => round.mode === "exam" && !tally(round).complete ? [] : Object.entries(round.answers));
  submitted.sort(([, a], [, b]) => a.submittedAt.localeCompare(b.submittedAt));
  for (const [questionId, response] of submitted) {
    const question = getQuestion(questionId);
    if (!question) continue;
    evaluate(question, response.original).forEach((correct, i) => {
      const id = mistakeKey(question, i);
      const previous = mistakes.get(id);
      if (correct && !previous) return;
      const part = question.parts[i];
      mistakes.set(id, {
        id, prompt: part.prompt, lesson: question.lesson, rule: part.rule,
        original: correct ? previous!.original : response.original[i],
        count: (previous?.count ?? 0) + Number(!correct), pending: !correct, time: response.submittedAt,
      });
    });
  }
  return [...mistakes.values()].sort((a, b) => Number(b.pending) - Number(a.pending) || b.time.localeCompare(a.time));
}

export function applyEvent(rounds: Round[], event: RoundEvent): Round[] {
  const existing = rounds.find(({ id }) => id === event.round.id);
  const round: Round = existing ?? { ...event.round, answers: {} };
  const answer = event.answer;
  const next = answer && round.questionIds.includes(answer.questionId) && !Object.hasOwn(round.answers, answer.questionId)
    ? { ...round, answers: { ...round.answers, [answer.questionId]: { original: answer.original, submittedAt: round.startedAt } } }
    : round;
  return [next, ...rounds.filter(({ id }) => id !== round.id)].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
