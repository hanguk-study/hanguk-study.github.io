import { pacedParts } from "./listening";
import { questions, type Part } from "./bank";
import { audioKey, lessons, stages } from "./course";

const letters: Record<string, string> = {
  "ㄱ": "기역", "ㄴ": "니은", "ㄷ": "디귿", "ㄹ": "리을", "ㅁ": "미음", "ㅂ": "비읍", "ㅅ": "시옷", "ㅇ": "이응", "ㅈ": "지읒", "ㅊ": "치읓", "ㅋ": "키읔", "ㅌ": "티읕", "ㅍ": "피읖", "ㅎ": "히읗",
  "ㄲ": "쌍기역", "ㄸ": "쌍디귿", "ㅃ": "쌍비읍", "ㅆ": "쌍시옷", "ㅉ": "쌍지읒",
  "ㅏ": "아", "ㅑ": "야", "ㅓ": "어", "ㅕ": "여", "ㅗ": "오", "ㅛ": "요", "ㅜ": "우", "ㅠ": "유", "ㅡ": "으", "ㅣ": "이",
  "ㅐ": "애", "ㅒ": "얘", "ㅔ": "에", "ㅖ": "예", "ㅘ": "와", "ㅙ": "왜", "ㅚ": "외", "ㅝ": "워", "ㅞ": "웨", "ㅟ": "위", "ㅢ": "의",
};

export function legacySpoken(part: Part, hand: boolean) {
  const text = (hand ? part.answer : (part.sound || part.prompt)).replace(/\s*（[^）]*）/g, "").trim();
  const chunks = text.split(/\s*\/\s*|\s+/);
  return chunks.every((item) => /^[가-힣]+$/.test(item) || !!letters[item]) ? chunks.map((item) => letters[item] || item).join(", ") : "";
}

export function answerSpoken(answer: string) {
  return /^[가-힣ㄱ-ㅎㅏ-ㅣ\s]+$/.test(answer) ? letters[answer] || answer : "";
}

export function speechEntries() {
  const items = new Map<string, { text: string; voice: string }>();
  function add(text: string, voice = "F1") {
    if (!text) return;
    const key = audioKey(text);
    const old = items.get(key);
    if (old && old.text !== text) throw new Error(`Audio key collision for ${text}`);
    if (!old) items.set(key, { text, voice });
  }
  for (const stage of stages) add(stage.ko);
  for (const lesson of lessons) {
    for (const line of [...lesson.words, ...lesson.examples]) add(line.audio);
    lesson.text.forEach((line, i) => add(line.audio, i % 2 ? "M1" : "F1"));
    add(lesson.text.map((line) => line.audio).join(" "));
    add(answerSpoken(lesson.check.answer));
    add(lesson.writing.model);
    add(lesson.speaking.model);
    add(lesson.speaking.cue, "M1");
  }
  for (const question of questions) {
    for (const part of question.parts) add(legacySpoken(part, question.kind === "hand"));
  }
  for (const { text, voice } of [...items.values()]) {
    for (const part of pacedParts(text)) add(part, voice);
  }
  return items;
}
