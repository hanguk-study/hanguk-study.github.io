
import { AudioLines, Check, Ear, ListChecks, NotebookPen } from "lucide-react";
import { corePractice, type CourseRound, type PracticeStatus } from "../lib/course-progress";
import { practiceSize, type Mode } from "../lib/training";
import { AnswerProgress } from "./answer-progress";

const tasks = {
  listen: { label: "本课听写", icon: Ear },
  words: { label: "本课词汇", icon: NotebookPen },
  roman: { label: "本课罗马字", icon: AudioLines },
  mixed: { label: "综合复习", icon: ListChecks },
} as const;

type Task = keyof typeof tasks;

export function LessonPractice({ lesson, readStatus, onStart, onOpen, next }: {
  lesson: string; readStatus: (mode: Mode) => PracticeStatus;
  onStart: (mode: Mode) => void; onOpen: (round: CourseRound) => void; next?: string;
}) {
  const completed = corePractice.filter((mode) => readStatus(mode).completed).length;
  const finished = completed === corePractice.length;
  return <aside className="study-panel unit-side">
    <div>
      <h2>本课练习</h2>
      <p>做完听写、词汇和罗马字各一轮，系统自动记为课程完成。</p>
    </div>
    <div className="unit-progress-count" role="status">
      <strong>{finished ? "课程已完成" : `已完成 ${completed} / ${corePractice.length} 项`}</strong>
      <progress className="learn-progress" value={completed} max={corePractice.length} aria-label="课程练习完成度" />
    </div>
    {corePractice.map((mode) => <PracticeCard key={mode} mode={mode} expected={practiceSize(mode, lesson)} status={readStatus(mode)}
      onStart={() => onStart(mode)} onOpen={onOpen} />)}
    <div className="unit-divider"></div>
    <PracticeCard mode="mixed" expected={practiceSize("mixed", lesson)} status={readStatus("mixed")}
      onStart={() => onStart("mixed")} onOpen={onOpen} />
    {finished && next && <a href={`#lesson/${next}`} className="learn-btn primary">学习下一课</a>}
  </aside>;
}

function PracticeCard({ mode, expected, status, onStart, onOpen }: {
  mode: Task; expected: number; status: PracticeStatus; onStart: () => void; onOpen: (round: CourseRound) => void;
}) {
  const { label, icon: Icon } = tasks[mode];
  const { round, past, completed } = status;
  const review = completed ? "再练一轮" : "开始";
  const oldTotal = past ? past.score.total + past.score.selfTotal : 0;
  const running = !!round && !round.done;
  const total = round?.ids.length ?? (completed ? oldTotal : expected);
  const answered = round?.answered ?? (completed ? oldTotal : 0);
  return <section className="course-task" aria-label={label}>
    <div className="course-task-heading">
      <strong><Icon size={16} /> {label}</strong>
      <span className={completed ? "task-done" : ""}>{completed ? <><Check size={14} /> 已完成</> : running ? "进行中" : mode === "mixed" ? "选做" : "未开始"}</span>
    </div>
    <div className="course-task-info">
      <span>{running && completed ? "复练 " : "已答 "}{answered}/{total}</span>
      <button type="button" className="learn-btn secondary task-start" onClick={() => running ? onOpen(round) : onStart()}>
        {running ? "继续" : review}<span className="visually-hidden">{label}</span>
      </button>
    </div>
    {!!round?.answered && <details className="task-details">
      <summary>逐题进度</summary>
      <AnswerProgress ids={round.ids} answers={round.answers} />
      {round.done && <button type="button" className="sync-inline review-round" onClick={() => onOpen(round)}>查看答案与解析</button>}
    </details>}
    {!round && past && <p className="task-summary">历史总分 {past.score.correct}/{past.score.total}，这轮只保存了总分。</p>}
  </section>;
}
