import { Check, X } from "lucide-react";
import { courseScore, type CourseResponse } from "../lib/course-progress";
import { getExercise, isSelfRated } from "../lib/training";

export function AnswerProgress({ ids, answers, position }: {
  ids: string[]; answers: Record<string, CourseResponse>; position?: number;
}) {
  const score = courseScore(ids, answers);
  const answered = score.total + score.selfTotal;
  return <div className="answer-progress" aria-label="逐题进度">
    <div className="answer-counts" aria-live="polite">
      <strong>已答 {answered}/{ids.length}</strong>
      {score.total > 0 && <><span>正确 {score.correct}</span><span>答错 {score.total - score.correct}</span></>}
      {score.selfTotal > 0 && <span>自评通过 {score.selfCorrect}/{score.selfTotal}</span>}
      <span>未答 {ids.length - answered}</span>
    </div>
    <ol className="answer-number-list">
      {ids.map((id, index) => {
        const answer = answers[id];
        const exercise = getExercise(id);
        const self = exercise && isSelfRated(exercise);
        const label = answer ? answer.correct ? self ? "自评通过" : "正确" : self ? "自评待复练" : "答错" : "未答";
        return <li key={id} className={answer ? answer.correct ? "answer-correct" : "answer-incorrect" : ""}
          aria-current={position === index ? "step" : undefined} title={`第 ${index + 1} 题 · ${label}`}>
          <span aria-hidden="true">{index + 1}{answer && (answer.correct ? <Check size={12} /> : <X size={12} />)}</span>
          <span className="visually-hidden">第 {index + 1} 题，{label}</span>
        </li>;
      })}
    </ol>
  </div>;
}
