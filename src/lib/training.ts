import { lessons, type Lesson, type Line } from "./course";
import { romanAnswer, type RomanAnswer } from "./course-roman";
import { isolatedSounds } from "./listening";
import { normalize as normalizePronunciation } from "./practice";

export const practiceModes = {
  mixed: { title: "随机综合练习", caption: "混合练习词汇、听写、罗马字和阅读" },
  words: { title: "词汇拼写", caption: "按提示填韩文字母或完整单词" },
  roman: { title: "罗马字拼读", caption: "看韩文，用英文字母写出实际读音" },
  listen: { title: "听力与听写", caption: "听音节、词语或句子，可用罗马字作答的题目会标明" },
  read: { title: "阅读理解", caption: "读短文找线索，零基础练字母与音节" },
  write: { title: "韩文写作", caption: "按提示动笔，对照范文自评" },
  talk: { title: "情境口说", caption: "听对方怎么说，开口回应并回听" },
  exam: { title: "TOPIK 阶段练习", caption: "15 题分级练习，含 TOPIK II 写作" },
} as const;

export type Mode = keyof typeof practiceModes;
type Skill = Exclude<Mode, "mixed" | "exam">;
export type AnswerFormat = "hangul" | "roman";
export type Exercise = {
  id: string; lesson: Lesson; skill: Skill; prompt: string; expected: string;
  pair?: [Exercise, Exercise];
  alternatives?: string[]; text?: Line | Line[]; audio?: string; roman?: RomanAnswer;
};
const exerciseIndex = new Map<string, Exercise>();
const closeVowels = [
  ["애", "에"], ["얘", "예"], ["왜", "웨", "외"],
];

const courseExercises = lessons.map((lesson) => {
  const make = (skill: Skill, prompt: string, expected: string, suffix = "", extras: Partial<Exercise> = {}): Exercise => {
    const id = `${lesson.id}:${skill}${suffix}`;
    const exercise = { id, lesson, skill, prompt, expected, ...extras };
    exerciseIndex.set(id, exercise);
    return exercise;
  };
  const wordBank = lesson.words.map((line, i) => make("words", line.zh, line.ko, `-${i}`, { audio: line.audio }));
  const readingAloud = [...lesson.words, ...lesson.examples, ...lesson.text].flatMap((line, i) => {
    const roman = romanAnswer(line.ko);
    return roman ? [make("roman", line.ko, line.ko, `-${i}`, { audio: line.audio, roman })] : [];
  });
  if (lesson.id === "consonants") {
    for (const line of lesson.text) {
      for (const sound of isolatedSounds(line.audio)) {
        const roman = romanAnswer(sound);
        if (roman) readingAloud.push(make("roman", sound, sound, "-sound-" + sound, { audio: sound, roman }));
      }
    }
  }
  const hearing = [...lesson.words, ...lesson.examples, ...lesson.text].map((line, i) => {
    const alternatives = lesson.level === 0 ? closeVowels.find((group) => group.includes(line.audio))?.filter((form) => form !== line.audio) : undefined;
    const reference = romanAnswer(line.audio);
    const roman = reference && { ...reference,
      alternatives: [...new Set([...reference.alternatives, ...(alternatives ?? []).flatMap((form) => romanAnswer(form)?.expected ?? [])])],
    };
    return make("listen", "听音频，按顺序写下听到的内容。", line.audio, `-${i}`, { audio: line.audio, text: line, alternatives, roman });
  });
  // Pair only independent prompts from this lesson. Stable source IDs keep saved rounds replayable.
  function withPairs(singles: Exercise[]) {
    const items = singles.filter((item) => !isolatedSounds(item.expected).length && !/[.!?]$/.test(item.expected));
    const pool = [...singles];
    for (const first of items) {
      for (const second of items) {
        if (first.expected === second.expected) continue;
        const variants = (item: Exercise) => item.roman ? [item.roman.expected, ...item.roman.alternatives] : [];
        const latin = variants(first).flatMap((a) => variants(second).map((b) => a + " / " + b));
        const forms = (item: Exercise) => [item.expected, ...(item.alternatives ?? [])];
        const answers = forms(first).flatMap((a) => forms(second).map((b) => a + " / " + b));
        const clue = (item: Exercise) => item.prompt.split(/[，,]\s*听\s+/)[0];
        const suffix = "-pair-" + first.id.split("-").pop() + "-" + second.id.split("-").pop();
        pool.push(make(first.skill, clue(first) + " / " + clue(second), answers[0], suffix, {
          pair: [first, second], alternatives: answers.slice(1),
          roman: latin.length ? { expected: latin[0], alternatives: latin.slice(1) } : undefined,
        }));
      }
    }
    return pool;
  }
  return {
    lesson: lesson.id,
    level: lesson.level,
    words: withPairs(wordBank), listen: withPairs(hearing.slice(0, lesson.words.length)).concat(hearing.slice(lesson.words.length)), roman: withPairs(readingAloud),
    read: [make("read", lesson.check.prompt, lesson.check.answer, "", { alternatives: lesson.check.alternatives, text: lesson.level === 0 ? undefined : lesson.text })],
    write: [make("write", lesson.writing.prompt, lesson.writing.model)],
    talk: [make("talk", lesson.speaking.prompt, lesson.speaking.model, "", { audio: lesson.speaking.cue })],
  };
});

export function getExercise(id: string) { return exerciseIndex.get(id); }

export function shuffle<T>(array: T[]) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function drawExercises(mode: Mode, level: number, topic?: string, recent: string[][] = []) {
  const choices = courseExercises.filter((items) => items.level === level && (!topic || items.lesson === topic));
  const age = new Map<string, number>();
  recent.forEach((ids, index) => {
    for (const id of ids) if (!age.has(id)) age.set(id, index);
  });
  function pick(skill: Skill, count: number, pairs = 0) {
    const pool = shuffle(choices.flatMap((item) => item[skill]))
      .sort((a, b) => (age.get(b.id) ?? recent.length) - (age.get(a.id) ?? recent.length));
    const singles = pool.filter((item) => !item.pair);
    const combined = pool.filter((item) => item.pair);
    const singleCount = Math.min(singles.length, Math.max(count - pairs, count - combined.length));
    return [...singles.slice(0, singleCount), ...combined.slice(0, count - singleCount)];
  }
  function arrange(items: Exercise[]) {
    const result = shuffle(items);
    if (result.length > 1 && result[0].id === recent[0]?.[0]) {
      const other = 1 + Math.floor(Math.random() * (result.length - 1));
      [result[0], result[other]] = [result[other], result[0]];
    }
    return result;
  }
  if (mode === "exam") {
    const reading = pick("read", 7);
    const writing = level >= 3 ? pick("write", 2) : [];
    return arrange([...pick("listen", 15 - writing.length - reading.length), ...reading, ...writing]);
  }
  if (mode === "mixed") {
    const reading = pick("read", 3);
    if (topic && reading.length && recent[0]?.includes(reading[0].id)) reading.pop();
    const listening = pick("listen", 3, 1);
    const roman = pick("roman", 3 - reading.length);
    return arrange([...reading, ...listening, ...roman, ...pick("words", 4, 1)]);
  }
  return arrange(pick(mode, 10, mode === "listen" ? 2 : 3));
}

export function isSelfRated(exercise: Exercise) { return exercise.skill === "talk" || exercise.skill === "write"; }

export function normalizeAnswer(text: string) {
  return text.normalize("NFKC").replace(/[\p{P}\p{Z}\s]+/gu, "").toLowerCase();
}

export function matches(exercise: Exercise, value: string, format: AnswerFormat = exercise.skill === "roman" ? "roman" : "hangul") {
  if (format === "roman") {
    const roman = exercise.roman;
    const normalized = normalizePronunciation(value.replace(/[,，、/／]+/g, " "));
    return !!roman && /^[a-z]+$/.test(normalized)
      && [roman.expected, ...roman.alternatives].some((answer) => normalizePronunciation(answer.replaceAll("/", " ")) === normalized);
  }
  const normalized = normalizeAnswer(value);
  return !!normalized && [exercise.expected, ...(exercise.alternatives ?? [])].some((answer) => normalizeAnswer(answer) === normalized);
}

export function practiceSize(mode: "listen" | "words" | "roman" | "mixed", topic: string) {
  const materials = courseExercises.find((item) => item.lesson === topic);
  if (!materials) return 0;
  if (mode === "mixed") return 10;
  return Math.min(10, materials[mode].length);
}

export function recommendation(level: number, completed: Set<string>, latest?: string) {
  const atLevel = lessons.filter((lesson) => lesson.level === level);
  const resume = atLevel.find((lesson) => lesson.id === latest && !completed.has(lesson.id));
  return resume ?? atLevel.find((lesson) => !completed.has(lesson.id))
    ?? lessons.find((lesson) => lesson.level > level && !completed.has(lesson.id));
}
