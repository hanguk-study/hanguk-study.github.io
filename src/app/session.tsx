
import { useRef, useState, type KeyboardEvent } from "react";
import { Check, CircleHelp, ClipboardCheck, LockKeyhole, RotateCcw, X } from "lucide-react";
import { lessonIndex, stages } from "../lib/course";
import { answerSpoken } from "../lib/audio-material";
import { romanAnswer } from "../lib/course-roman";
import { isolatedSounds } from "../lib/listening";
import { questionFormat } from "../lib/question-format";
import { getExercise, isSelfRated, matches, normalizeAnswer, practiceModes, type AnswerFormat, type Exercise, type Mode } from "../lib/training";
import { Speak, stopCourseAudio } from "./speak";
import { Recorder } from "./recorder";
import { HangulKeys } from "./hangul-keys";
import { AnswerProgress } from "./answer-progress";
import { courseResponseLimit, courseScore, type CourseResponse } from "../lib/course-progress";

export type SessionData = {
  id: string; mode: Mode; level: number; topic?: string; ids: string[]; position: number; startedAt?: string;
  answers: Record<string, CourseResponse>; drafts: Record<string, string>; listenFormat?: AnswerFormat; finished: boolean;
};

export const writingChecks = ["回应题目要求", "句子连贯，语体一致", "核对词尾、助词和拼写"];
export const speakingChecks = ["回答了对方的问题", "表达清楚，连读自然", "语气适合双方关系"];

export function OutputTask({ kind, prompt, cue, model, rate }: {
  kind: "write" | "talk"; prompt: string; cue?: string; model: string; rate: number;
}) {
  const [draft, setDraft] = useState("");
  const [visible, setVisible] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const isTalk = kind === "talk";
  const criteria = isTalk ? speakingChecks : writingChecks;
  return <div className="output-task">
    <p className="task-prompt">{prompt}</p>
    {isTalk ? <>
      {cue && <div className="task-audio"><Speak text={cue} rate={rate} label="听对方怎么说" /><span lang="ko">{cue}</span></div>}
      <Recorder />
    </> : <>
      <label className="write-label">我的韩文草稿<textarea placeholder="在这里写，或先在纸上完成" rows={5} value={draft} onChange={(event) => setDraft(event.target.value)} /></label>
      <HangulKeys value={draft} onChange={setDraft} />
    </>}
    <button className="learn-btn secondary" type="button" aria-expanded={visible} onClick={() => setVisible(!visible)}>
      {visible ? "收起参考答案" : "查看参考答案"}
    </button>
    {visible && <div className="model-answer">
      <div><strong>参考答案</strong><Speak text={model} rate={rate} /></div><p lang="ko">{model}</p>
      <fieldset className="self-checks"><legend>对照自评</legend>
        {criteria.map((item) => <label key={item}><input type="checkbox" checked={checked.includes(item)}
          onChange={(event) => setChecked(event.target.checked ? [...checked, item] : checked.filter((previous) => previous !== item))} />{item}</label>)}
      </fieldset>
    </div>}
  </div>;
}

export function PracticeSession({ data, rate, onChange, onAnswer, onRestart }: {
  data: SessionData; rate: number; onChange: (data: SessionData) => void;
  onAnswer: (questionId: string, response: CourseResponse) => void; onRestart: () => void;
}) {
  if (data.finished) return <Results data={data} rate={rate} onRestart={onRestart} />;
  const exercise = getExercise(data.ids[data.position]);
  if (!exercise) return <div className="study-panel"><h1>这轮练习已失效</h1><button type="button" className="learn-btn primary" onClick={onRestart}>重新开始</button></div>;
  const exerciseId = exercise.id;
  const response = data.answers[exerciseId];
  const canChooseFormat = data.mode !== "exam" && exercise.skill === "listen" && !!exercise.roman;
  const format: AnswerFormat = response?.format ?? (exercise.skill === "roman" || (canChooseFormat && data.listenFormat === "roman") ? "roman" : "hangul");
  const draftKey = format === "roman" ? `${exerciseId}:roman` : exerciseId;

  function submit(value: string, correct: boolean) {
    if (response) return;
    const answer = { value, correct, format };
    onChange({ ...data, answers: { ...data.answers, [exerciseId]: answer } });
    onAnswer(exerciseId, answer);
  }
  function next() {
    stopCourseAudio();
    if (data.position + 1 < data.ids.length) {
      onChange({ ...data, position: data.position + 1 });
      return;
    }
    onChange({ ...data, finished: true });
  }
  return <QuestionView key={exercise.id} exercise={exercise} data={data} rate={rate} format={format} canChooseFormat={canChooseFormat} draft={data.drafts[draftKey] ?? ""}
    onFormat={(value) => onChange({ ...data, listenFormat: value })}
    onDraft={(value) => onChange({ ...data, drafts: { ...data.drafts, [draftKey]: value } })}
    onSubmit={submit} onNext={next} />;
}

function QuestionView({ exercise, data, rate, format, canChooseFormat, draft, onFormat, onDraft, onSubmit, onNext }: {
  exercise: Exercise; data: SessionData; rate: number; format: AnswerFormat; canChooseFormat: boolean; draft: string;
  onFormat: (format: AnswerFormat) => void; onDraft: (value: string) => void;
  onSubmit: (value: string, correct: boolean) => void; onNext: () => void;
}) {
  const response = data.answers[exercise.id];
  const instruction = questionFormat(exercise, format);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const self = isSelfRated(exercise);
  const last = data.position + 1 === data.ids.length;

  function finish(value: string, correct: boolean) {
    onSubmit(value, correct);
    requestAnimationFrame(() => feedback.current?.focus({ preventScroll: true }));
  }
  function confirm() {
    if (response) return;
    if (!normalizeAnswer(draft)) {
      setError(true);
      input.current?.focus();
      return;
    }
    finish(draft, matches(exercise, draft, format));
  }

  function enter(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" || event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229
      || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.repeat) { event.preventDefault(); return; }
    if (!(event.target instanceof HTMLElement) || event.target.closest("button, a, textarea, audio")) return;
    if (response) { event.preventDefault(); onNext(); }
    else if (!self) { event.preventDefault(); confirm(); }
  }

  return <div className="training-wrap" onKeyDown={enter}>
    <div className="training-top">
      <div><a className="plain-link" href={data.topic ? `#lesson/${data.topic}` : "#practice"}>{data.topic ? "返回本课" : "练习模式"}</a><h1>{practiceModes[data.mode].title}</h1></div>
      <span>第 <strong>{data.position + 1}</strong> / {data.ids.length} 题</span>
    </div>
    <progress className="learn-progress" max={data.ids.length} value={Object.keys(data.answers).length} aria-label="本轮答题进度" />
    <AnswerProgress ids={data.ids} answers={data.answers} position={data.position} />
    <section className="study-panel question-panel">
      <div className="topic-line"><span>{stages[exercise.lesson.level].name}</span><span>{exercise.lesson.title}</span><span>{exercise.skill === "read" && !exercise.text ? "基础拼读" : practiceModes[exercise.skill].title}</span></div>
      <h2>{instruction.title}</h2>
      {instruction.stimulus && <p className={`question-stimulus${exercise.skill === "roman" ? " stimulus-korean" : ""}`}
        lang={exercise.skill === "roman" ? "ko" : undefined}>{instruction.stimulus}</p>}
      <p id="answer-instruction" className="answer-instruction">{instruction.help}</p>
      {exercise.skill === "listen" && exercise.pair && <div className="listen-box">
        {exercise.pair.map((item, index) => <Speak key={item.id} text={item.audio!} rate={rate} label={`播放第 ${index + 1} 段`} />)}
      </div>}
      {exercise.skill === "listen" && exercise.audio && <ListeningPrompt audio={exercise.audio} rate={rate} />}
      {exercise.skill === "words" && exercise.audio && /^[ㄱ-ㅎㅏ-ㅣ]$/.test(exercise.expected)
        && <div className="question-preview"><Speak text={exercise.audio} rate={rate} label="听这个字母的示范" /></div>}
      {exercise.skill === "read" && Array.isArray(exercise.text) && <div className="read-box">
        <p lang="ko">{exercise.text.map((line) => line.ko).join(" ")}</p>
        <Speak text={exercise.text.map((line) => line.audio).join(" ")} rate={rate} label="听全文" />
      </div>}
      {exercise.skill === "talk" && !response && <>
        {exercise.audio && <div className="listen-box"><Speak text={exercise.audio} rate={rate} label="听对方怎么说" /></div>}
        <Recorder />
      </>}
      {!self && <form onSubmit={(event) => { event.preventDefault(); confirm(); }}>
        {!response && canChooseFormat && <fieldset className="answer-format">
          <legend>选择作答方式</legend>
          <button type="button" aria-pressed={format === "hangul"} onClick={() => { onFormat("hangul"); setError(false); input.current?.focus(); }}>韩文</button>
          <button type="button" aria-pressed={format === "roman"} onClick={() => { onFormat("roman"); setError(false); input.current?.focus(); }}>罗马字</button>
        </fieldset>}
        <label className="write-label">{instruction.label}<input ref={input} autoFocus={data.position > 0 && !response}
          aria-describedby="answer-instruction" placeholder={instruction.placeholder} lang={format === "roman" ? "en" : undefined}
          autoComplete="off" autoCapitalize="none" spellCheck={false}
          maxLength={500} enterKeyHint="send" value={response?.value ?? draft} readOnly={!!response}
          onChange={(event) => { onDraft(event.target.value); setError(false); }} /></label>
        {error && <p role="alert" className="training-error">先填上答案，再提交。</p>}
        {!response && <>
          {format === "hangul" && <HangulKeys value={draft} onChange={(value) => { onDraft(value); setError(false); }} />}
          <div className="training-actions"><button type="submit" className="learn-btn primary">提交答案</button><span>Enter 提交 · 提交后锁定</span></div>
        </>}
      </form>}
      {self && !response && <>
        {exercise.skill === "write" && <>
          <label className="write-label">我的韩文草稿<textarea rows={6} maxLength={courseResponseLimit} value={draft} onChange={(event) => onDraft(event.target.value)} placeholder="在这里写，或先在纸上完成" /></label>
          <HangulKeys value={draft} onChange={onDraft} />
        </>}
        {!revealed ? <button className="learn-btn primary" type="button" onClick={() => setRevealed(true)}>查看参考并自评</button> : <div className="model-answer">
          <div><strong>参考答案</strong><Speak text={exercise.expected} rate={rate} /></div><p lang="ko">{exercise.expected}</p>
          <ul>{(exercise.skill === "write" ? writingChecks : speakingChecks).map((label) => <li key={label}>{label}</li>)}</ul>
          <div className="training-actions">
            <button className="learn-btn primary" type="button" onClick={() => finish(draft, true)}><Check size={16} /> 达到要点</button>
            <button className="learn-btn secondary" type="button" onClick={() => finish(draft, false)}><RotateCcw size={16} /> 需要再练</button>
          </div>
        </div>}
      </>}
      {response && <div className="training-feedback" ref={feedback} tabIndex={-1}>
        <ExerciseFeedback exercise={exercise} response={response} rate={rate} />
        <div className="training-actions"><button type="button" className="learn-btn primary" onClick={onNext}>{last ? "查看本轮成绩" : "下一题"}</button>
          <span><LockKeyhole size={14} /> Enter {last ? "查看成绩" : "下一题"}</span></div>
      </div>}
    </section>
  </div>;
}

function ListeningPrompt({ audio, rate }: { audio: string; rate: number }) {
  const sounds = isolatedSounds(audio);
  return <div className="listen-box">
    <Speak text={audio} rate={rate} label={sounds.length ? `播放全部 ${sounds.length} 个音` : "播放题目音频"} />
    <span>{sounds.length ? "每个音节之间有停顿" : "可以重复播放"}</span>
    {!!sounds.length && <div className="listen-segments" role="group" aria-label="单独重听每个音节">
      {sounds.map((sound, i) => <Speak key={i} text={sound} rate={rate} label={`第 ${i + 1} 音`} />)}
    </div>}
  </div>;
}

function ExerciseFeedback({ exercise, response, rate }: { exercise: Exercise; response: CourseResponse; rate: number }) {
  const self = isSelfRated(exercise);
  const roman = (response.format === "roman" || exercise.skill === "roman") ? exercise.roman : undefined;
  const vowelSpelling = exercise.skill === "words" && /^[ㅏ-ㅣ]$/.test(exercise.expected) ? romanAnswer(exercise.expected)?.expected : undefined;
  const answerAudio = exercise.skill === "listen" || exercise.skill === "words" || exercise.skill === "roman" ? exercise.audio
    : exercise.skill === "read" ? answerSpoken(exercise.expected) : exercise.expected;
  return <div className={`exercise-feedback ${response.correct ? "right" : "review"}`}>
    <div className="feedback-title">{response.correct ? <Check size={18} /> : <X size={18} />}
      <strong>{self ? response.correct ? "自评达到要点" : "可以再练一次" : response.correct ? "回答正确" : "再对照一下"}</strong></div>
    <div className="answer-line"><span>参考答案</span><b lang={roman ? "en" : /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(exercise.expected) ? "ko" : "zh-Hans"}>{roman?.expected ?? exercise.expected}</b>{answerAudio && <Speak compact text={answerAudio} rate={rate} />}</div>
    {exercise.pair && <div className="listen-box">{exercise.pair.map((item, index) =>
      <Speak key={item.id} text={item.audio!} rate={rate} label={`听第 ${index + 1} 项`} />)}</div>}
    {roman && <div className="answer-line"><span>对应韩文</span><b lang="ko">{exercise.expected}</b></div>}
    {vowelSpelling && <p><span lang="ko">{exercise.expected}</span> 是元音字母，罗马字写作 <b>{vowelSpelling}</b>。加上起首 ㅇ 才写成完整音节 <span lang="ko">{exercise.audio}</span>，这个位置的 ㅇ 不发音。</p>}
    {!Array.isArray(exercise.text) && exercise.text?.zh && <p>{exercise.text.zh}</p>}
    {exercise.skill === "read" && <p>{exercise.lesson.id === "consonants" ? "ㅁ 在上，ㅗ 在下，合起来是 모。这是一个完整的韩文音节。" : exercise.lesson.explanation}</p>}
    {exercise.skill === "listen" && !exercise.pair && !!exercise.alternatives?.length && <p>这个元音在日常发音中容易合流，也接受 {(roman?.alternatives ?? exercise.alternatives).join("、")}。</p>}
    {!!response.value && <div className="answer-line"><span>你的答案</span><b>{response.value}</b></div>}
  </div>;
}

function Results({ data, rate, onRestart }: { data: SessionData; rate: number; onRestart: () => void }) {
  const score = courseScore(data.ids, data.answers);
  const topic = data.topic ? lessonIndex.get(data.topic) : undefined;
  return <div className="training-wrap">
    <div className="training-top"><div><a className="plain-link" href="#practice">练习模式</a><h1>本轮成绩</h1></div></div>
    <section className="study-panel session-summary">
      <div className="topic-line"><ClipboardCheck size={20} /> {topic?.title ?? stages[data.level].name} · {practiceModes[data.mode].title}</div>
      <div className="score-cards">
        {score.total > 0 && <div><span>客观题</span><strong>{score.correct} / {score.total}</strong></div>}
        {score.selfTotal > 0 && <div><span>自评达到要点</span><strong>{score.selfCorrect} / {score.selfTotal}</strong></div>}
      </div>
      {data.mode === "exam" && <p className="small-muted"><CircleHelp size={17} /> 成绩用于站内复习，正式 TOPIK 分数和等级以考试结果为准。</p>}
      <div className="training-actions"><button type="button" className="learn-btn primary" onClick={onRestart}>再练一轮</button><a className="learn-btn secondary" href={topic ? `#lesson/${topic.id}` : "#catalog"}>回到课程</a></div>
    </section>
    <h2 className="section-title">逐题回顾</h2>
    <AnswerProgress ids={data.ids} answers={data.answers} />
    {data.ids.map((id, index) => {
      const exercise = getExercise(id);
      const response = data.answers[id];
      if (!exercise || !response) return null;
      return <details className="study-panel result-row" open={!response.correct || undefined} key={id}>
        <summary><span>{response.correct ? <Check size={16} /> : <X size={16} />}</span>第 {index + 1} 题 · {exercise.lesson.title}</summary>
        <p>{questionFormat(exercise, response.format ?? "hangul").title}</p><ExerciseFeedback exercise={exercise} response={response} rate={rate} />
      </details>;
    })}
  </div>;
}
