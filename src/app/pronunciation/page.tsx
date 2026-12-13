
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import {
  BookOpen, Check, ChevronDown, ClipboardList, GraduationCap,
  History, LibraryBig, LockKeyhole, NotebookPen, RotateCcw, Shuffle, Sparkles, Target, X,
} from "lucide-react";
import { getQuestion, lessons, liquidSource, pronunciationSource, questions, romanizationSource, rules, type Part, type Question } from "../../lib/bank";
import { collectMistakes, draw, evaluate, modes, normalize, tally, validSubmission, type Mode, type Round, type Submission } from "../../lib/practice";
import { readLocal, useRecords, writeLocal } from "../use-records";
import { Speak } from "../speak";
import { DeviceTools } from "../device-tools";
import { legacySpoken } from "../../lib/audio-material";

type Section = "home" | "mistakes" | "history" | "rules";
type View = Section | "quiz" | "result";
const nav = [
  { id: "home", name: "练习", Icon: BookOpen },
  { id: "mistakes", name: "错题本", Icon: RotateCcw },
  { id: "history", name: "历史记录", Icon: History },
  { id: "rules", name: "发音规则", Icon: LibraryBig },
] as const;
const initialDate = new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Kuala_Lumpur" });
const date = (iso: string) => initialDate.format(new Date(iso));
const displayOriginal = (value: string) => value === "correct" ? "手写自评正确" : value === "incorrect" ? "手写自评错误" : value;
const positionKey = "hangul.practice.position.v1";

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [activeId, setActiveId] = useState("");
  const [position, setPosition] = useState(0);
  const roundMenu = useRef<HTMLHeadingElement>(null);
  const answerInputs = useRef<Array<HTMLInputElement | null>>([]);
  const { rounds, record, status } = useRecords();
  const active = rounds.find((round) => round.id === activeId);
  const unfinished = rounds.find((round) => !tally(round).complete);
  const mistakes = collectMistakes(rounds);
  const pending = mistakes.filter((item) => item.pending);
  const recent = rounds.find((round) => tally(round).complete);
  const recentScore = recent ? tally(recent) : null;

  useEffect(() => {
    const saved = readLocal<{ id: string; position: number; view: View } | null>(positionKey, null);
    if (saved?.view === "quiz" || saved?.view === "result") {
      setActiveId(saved.id);
      setPosition(saved.position);
      setView(saved.view);
    }
  }, []);

  function navigate(next: View, id = activeId, cursor = position, focusAnswer = false) {
    setView(next);
    setActiveId(id);
    setPosition(cursor);
    writeLocal(positionKey, { id, position: cursor, view: next });
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      const target = (focusAnswer ? answerInputs.current[0] : null) ?? roundMenu.current;
      target?.focus({ preventScroll: true });
    });
  }

  function begin(mode: Mode, lesson?: number, retryIds: string[] = []) {
    const questionIds = draw(mode, lesson, retryIds);
    if (!questionIds.length) return;
    const id = crypto.randomUUID();
    const title = mode === "lesson" && lesson ? `第 ${lesson} 课 · ${lessons[lesson - 1]}` : modes[mode];
    record({ round: { id, mode, title, questionIds, startedAt: new Date().toISOString() } });
    navigate("quiz", id, 0);
  }

  function openRound(round: Round) {
    const next = round.questionIds.findIndex((id) => !round.answers[id]);
    navigate(next < 0 ? "result" : "quiz", round.id, Math.max(0, next));
  }

  function submit(question: Question, original: string[]) {
    if (!active || active.answers[question.id] || !validSubmission(question, original)) return;
    const { answers: _answers, ...round } = active;
    record({ round, answer: { questionId: question.id, original } });
  }

  const quizPosition = active ? Math.min(position, active.questionIds.length - 1) : 0;
  const question = active ? getQuestion(active.questionIds[quizPosition]) : undefined;
  const practiceView = view === "quiz" || view === "result";
  const activeNav = practiceView ? "home" : view;

  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="wordmark" onClick={() => navigate("home")} aria-label="发音专项首页">
          <img className="brand-icon" src="hangul.svg" alt="" width="38" height="38" />
          <span>发音专项</span>
        </button>
        <nav aria-label="网站导航">
          {nav.map(({ id, name, Icon }) => <button type="button" key={id} className={activeNav === id ? "navitem current" : "navitem"} aria-current={activeNav === id ? "page" : undefined} onClick={() => navigate(id)}>
            <Icon size={17} />{name}
          </button>)}
        </nav>
        <a className="private" href="./">返回韩语学习</a>
      </div>
    </header>
    <main className={practiceView ? "shell narrow" : "shell"}>
      {view === "home" && <>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span></span> 第 12 课 · 发音变化</div>
            <h1 ref={roundMenu} tabIndex={-1}>先练送气音化</h1>
            <p>从 <b lang="ko">읽히다</b> 和 <b lang="ko">넓히면</b> 开始，对照练习双收音遇到 ㅎ 和遇到元音时的读法。</p>
            <div className="hero-actions">
              <button type="button" className="button primary" onClick={() => begin("focus")}><Target size={19} /> 开始强化练习</button>
              {unfinished && <button type="button" className="button soft" onClick={() => openRound(unfinished)}>继续上次练习</button>}
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-ring ring-one"></div><div className="art-ring ring-two"></div>
            <span className="art-spark">✦</span><span className="art-star">✦</span>
            <div className="glyph-card back-card"><span lang="ko">ㅎ</span><i></i></div>
            <div className="glyph-card front-card"><span lang="ko">ㄺ</span><div className="art-divider"></div><i></i><i></i></div>
            <div className="art-dot"></div>
          </div>
        </section>

        <section className="dashboard-row" aria-label="练习模式和最近成绩">
          <div className="modes-section">
            <SectionHeading title="选择练习模式" />
            <div className="modes-grid">
              <ModeCard icon={<Shuffle size={20} />} name="随机混合复习" description="横跨第 1–12 课 · 每轮 10 题" action="开始复习" color="purple" onClick={() => begin("mixed")} />
              <ModeCard icon={<GraduationCap size={21} />} name="第 12 课结课测验" description="15 题 · 全卷完成后公布答案" action="开始测验" color="green" onClick={() => begin("exam")} />
              <ModeCard icon={<RotateCcw size={20} />} name="错题重练" description={pending.length ? `${pending.length} 个待巩固小项 · 每轮最多 10 题` : "查看已巩固的错题"} action={pending.length ? "开始重练" : "查看错题本"} color="orange" onClick={() => pending.length ? begin("retry", undefined, pending.map((item) => item.id)) : navigate("mistakes")} />
            </div>
          </div>
          <section className="recent-panel">
            <div className="recent-label"><History size={16} /> 最近成绩</div>
            <div className="recent-score">{recentScore ? `${recentScore.correct}/${recentScore.total}` : "—"} <span>整题</span></div>
            <div className="recent-detail">细分 <b>{recentScore ? `${recentScore.goodParts}/${recentScore.parts}` : "—"}</b></div>
            <div className="recent-foot">{recent ? recent.title : "完成练习后显示成绩"}</div>
          </section>
        </section>

        <section className="curriculum">
          <SectionHeading title="按课练习" detail={`第 1–12 课 · ${questions.length} 道题 · 每轮 10 题`} />
          <div className="lesson-grid">
            {lessons.map((name, index) => <button className={index === 11 ? "lesson featured-lesson" : "lesson"} type="button" key={name} onClick={() => begin("lesson", index + 1)}>
              <span className="lesson-number">{index + 1}</span><span>{name}</span>{index === 11 && <Sparkles size={15} className="lesson-star" />}
            </button>)}
          </div>
        </section>
      </>}

      {view === "quiz" && active && question && <Quiz
        key={active.id + ":" + quizPosition}
        active={active} question={question} position={quizPosition} heading={roundMenu} inputRefs={answerInputs}
        onExit={() => navigate("home")} onSubmit={submit}
        onNext={(focusAnswer) => {
          const next = active.questionIds.findIndex((id, index) => index > quizPosition && !active.answers[id]);
          const firstUnanswered = active.questionIds.findIndex((id) => !active.answers[id]);
          if (next < 0 && firstUnanswered < 0) navigate("result", active.id);
          else navigate("quiz", active.id, next < 0 ? firstUnanswered : next, focusAnswer);
        }}
      />}
      {view === "result" && active && <Results round={active} heading={roundMenu} onHome={() => navigate("home")} onRetry={(ids) => begin("retry", undefined, ids)} />}
      {practiceView && !active && <div className="surface empty">
        <h1 ref={roundMenu} tabIndex={-1}>{status === "loading" ? "正在读取练习" : "未找到这一轮练习"}</h1>
        <button type="button" className="button soft" onClick={() => navigate("home")}>返回练习首页</button>
      </div>}

      {view === "mistakes" && <section>
        <PageTitle icon={<RotateCcw size={23} />} title="错题本" detail="按小项记录错题。重练答对后会移到「已巩固」。" heading={roundMenu} />
        <div className="surface list-surface">
          <div className="list-heading"><SectionHeading title={`待巩固（${pending.length}）`} />
            <button type="button" className="button primary" disabled={!pending.length} onClick={() => begin("retry", undefined, pending.map((item) => item.id))}><RotateCcw size={16} /> 开始重练</button>
          </div>
          {!pending.length && <p className="empty-message">目前没有待重练的小项。</p>}
          {pending.map((item) => <div className="mistake-row" key={item.id}>
            <div><strong lang={getQuestion(item.id)?.kind === "hand" ? "zh-Hans" : "ko"}>{item.prompt}</strong>
              <span className="row-meta">第 {item.lesson} 课 · {rules[item.rule].name} · 错 {item.count} 次</span>
            </div>
            <span className="old-answer"><span>上次答错</span> {displayOriginal(item.original)}</span>
            <button type="button" className="button soft compact" onClick={() => begin("retry", undefined, [item.id])}>重练此题</button>
          </div>)}
        </div>
        {mistakes.some((item) => !item.pending) && <div className="surface list-surface mastered">
          <SectionHeading title="已巩固" />
          {mistakes.filter((item) => !item.pending).map((item) => <div className="mistake-row" key={item.id}>
            <div><strong>{item.prompt}</strong><span className="row-meta">第 {item.lesson} 课 · {rules[item.rule].name}</span></div>
            <span className="mastery"><Check size={16} /> 最近已答对</span>
            <button type="button" className="button soft compact" onClick={() => begin("retry", undefined, [item.id])}>再练一次</button>
          </div>)}
        </div>}
      </section>}

      {view === "history" && <section>
        <PageTitle icon={<History size={23} />} title="历史记录" detail="查看每轮整题和细分成绩，继续未完成的练习。" heading={roundMenu} />
        <div className="surface list-surface history-list">
          {rounds.map((round) => {
            const score = tally(round);
            const visible = round.mode !== "exam" || score.complete;
            return <div className="history-row" key={round.id}>
              <div><strong>{round.title}</strong><span className="row-meta">{date(round.startedAt)}（马来西亚时间） · {score.complete ? "已完成" : `已作答 ${score.answered}/${score.total} 题`}</span></div>
              {visible && <div className="history-score"><b>{score.correct}/{score.complete ? score.total : score.answered}</b> 整题 <b>{score.goodParts}/{score.complete ? score.parts : score.answeredParts}</b> 细分</div>}
              <button type="button" className="button soft compact" onClick={() => openRound(round)}>{score.complete ? "查看成绩" : "继续练习"}</button>
            </div>;
          })}
          {!rounds.length && <p className="empty-message">完成练习后，成绩会显示在这里。</p>}
        </div>
        <div className="footnote">登录同一 ChatGPT 账号，已同步的记录可在手机和电脑查看。</div>
      </section>}

      {view === "rules" && <section>
        <PageTitle icon={<LibraryBig size={23} />} title="发音规则" detail="按实际发音输入英文拼读。字母题会标明是起音、元音还是收音。" heading={roundMenu} />
        <div className="surface rules-intro">
          <h2>拼读评分</h2>
          <p>接受大小写、空格、连字符和常用音节分隔符，也接受 ŏ / ŭ 对应 eo / eu。个别送气音接受相应的 kh 或 ph 写法。能改变读音的差异会判错，例如 k 和 g、p 和 b、wi 和 oe。</p>
          <p>答题按语音判分，不评长短音，也不要求照抄官方罗马字的非语音例外。例如紧音化后实际是 [ㅆ] 时，按 ss 作答。</p>
          <div className="source-links">
            <a href={pronunciationSource} target="_blank" rel="noreferrer">韩国国立国语院《标准发音法》</a>
            <a href={romanizationSource} target="_blank" rel="noreferrer">《国语罗马字表记法》</a>
            <a href={liquidSource} target="_blank" rel="noreferrer">国立国语院对 싫네 的说明</a>
          </div>
        </div>
        <div className="rules-grid">
          {Object.entries(rules).filter(([key]) => key !== "writing").map(([key, rule]) => <details className="surface rule-card" key={key} open={key === "aspiration" ? true : undefined}>
            <summary>{rule.name}<ChevronDown size={17} /></summary><p>{rule.text}</p><span>{rule.ref}</span>
          </details>)}
        </div>
      </section>}
      <footer className="footer">
        <span>发音专项</span>
        <DeviceTools />
      </footer>
    </main>
  </>;
}

function SectionHeading({ title, detail }: { title: string; detail?: string }) {
  return <div className="section-heading"><h2>{title}</h2>{detail && <span>{detail}</span>}</div>;
}

function PageTitle({ icon, title, detail, heading }: { icon: ReactNode; title: string; detail: string; heading: React.RefObject<HTMLHeadingElement | null> }) {
  return <div className="page-title"><div className="page-icon">{icon}</div><div><h1 ref={heading} tabIndex={-1}>{title}</h1><p>{detail}</p></div></div>;
}

function ModeCard({ icon, name, description, action, color, onClick }: { icon: ReactNode; name: string; description: string; action: string; color: string; onClick: () => void }) {
  return <article className="surface mode-card">
    <span className={`mode-icon ${color}`}>{icon}</span>
    <h3>{name}</h3><p>{description}</p>
    <button type="button" className="mode-action" onClick={onClick}>{action}</button>
  </article>;
}

function Quiz({ active, question, position, heading, inputRefs, onExit, onSubmit, onNext }: {
  active: Round; question: Question; position: number; heading: React.RefObject<HTMLHeadingElement | null>;
  inputRefs: React.RefObject<Array<HTMLInputElement | null>>;
  onExit: () => void; onSubmit: (question: Question, original: string[]) => void; onNext: (focusAnswer: boolean) => void;
}) {
  const response = active.answers[question.id];
  const score = tally(active);
  const count = active.questionIds.length;
  const exam = active.mode === "exam";
  const draftKey = `hangul.draft.${active.id}.${question.id}`;
  const [original, setOriginal] = useState<string[]>(() => readLocal(draftKey, question.parts.map(() => "")));
  const [revealed, setRevealed] = useState(() => readLocal(draftKey + ".reveal", false));
  const [validation, setValidation] = useState("");
  const feedbackRef = useRef<HTMLDivElement>(null);
  const last = score.complete;
  const isHand = question.kind === "hand";
  const label = isHand ? "手写韩文" : question.kind === "letter" ? (question.lesson === 2 ? "输入起音拼读" : "输入英文拼读") : "输入实际读音";
  function change(index: number, value: string) {
    const next = original.map((answer, i) => i === index ? value : answer);
    setOriginal(next);
    writeLocal(draftKey, next);
    if (validation) setValidation("");
  }
  function confirm(values: string[]) {
    if (response) return;
    const firstBlank = values.findIndex((value) => !normalize(value));
    if (!validSubmission(question, values)) {
      setValidation("请给每个小项输入英文拼读。");
      inputRefs.current[firstBlank]?.focus();
      return;
    }
    onSubmit(question, values);
    requestAnimationFrame(() => {
      feedbackRef.current?.focus({ preventScroll: true });
      if (feedbackRef.current && feedbackRef.current.getBoundingClientRect().top > window.innerHeight * .8) feedbackRef.current.scrollIntoView({ block: "nearest" });
    });
  }
  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!response) confirm(original);
  }
  function handleEnter(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" || event.defaultPrevented || event.nativeEvent.isComposing
      || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.repeat) {
      event.preventDefault();
      return;
    }
    if (!(event.target instanceof HTMLElement) || event.target.closest("button, a")) return;
    if (response) {
      event.preventDefault();
      onNext(true);
    } else if (!isHand) {
      event.preventDefault();
      confirm(original);
    }
  }
  return <div onKeyDown={handleEnter}>
    <div className="quiz-top">
      <div><button className="text-action" type="button" onClick={onExit}>返回练习首页</button><h1 ref={heading} tabIndex={-1}>{active.title}</h1></div>
      <span className="question-count">第 <b>{position + 1}</b> / {count} 题</span>
    </div>
    <progress className="progress" max={count} value={score.answered} aria-label={`已作答 ${score.answered} 题，共 ${count} 题`}></progress>
    {exam && <p className="exam-note"><ClipboardList size={17} /> 提交后锁定本题，完成 15 题后显示成绩和解析。结课目标 14/15。</p>}
    <section className="surface question-card">
      <div className="question-type"><span className="mode-icon purple">{isHand ? <NotebookPen size={18} /> : <BookOpen size={18} />}</span>
        <div><h2>{label}</h2><span>第 {question.lesson} 课 · {lessons[question.lesson - 1]}</span></div>
      </div>
      {isHand ? <div className="hand-block">
        <p>先在纸上写出下列韩文，再查看答案自行对照。</p>
        <div className="writing-prompt">{question.parts[0].prompt}</div>
        {!response && (revealed ? <div className="self-eval">
          <p>参考答案 <b lang="ko">{question.parts[0].answer}</b></p>
          <button type="button" className="button primary" onClick={() => confirm(["correct"])}><Check size={17} /> 我写对了</button>
          <button type="button" className="button soft" onClick={() => confirm(["incorrect"])}><X size={17} /> 我写错了</button>
        </div> : <button type="button" className="button primary" onClick={() => { setRevealed(true); writeLocal(draftKey + ".reveal", true); }}>我已写好，显示答案</button>)}
      </div> : <form onSubmit={submitForm} noValidate>
        <p className="question-help">{question.kind === "letter" ? "按题面写出对应的英文字母拼法。" : "按这个词的实际发音拼读。每个小项填一个输入框。"}</p>
        <div className={`prompt-grid cells-${question.parts.length}`}>
          {question.parts.map((part, i) => <label className="prompt-field" key={i}>
            <span className="korean-prompt" lang="ko">{part.prompt}</span>
            <span className="field-label">第 {i + 1} 项拼读</span>
            <input aria-label={`第 ${i + 1} 项拼读 ${part.prompt}`} ref={(element) => { inputRefs.current[i] = element; }}
              value={response?.original[i] ?? original[i] ?? ""} maxLength={100} readOnly={!!response}
              name={`answer-${i}`} placeholder="输入英文拼读" autoComplete="off" autoCapitalize="none" spellCheck={false}
              enterKeyHint={response ? "next" : "send"}
              onChange={(event) => change(i, event.target.value)} />
          </label>)}
        </div>
        {!response && <div className="quiz-submit">
          <button className="button primary" type="submit">提交答案</button>
          <span className="lock-note"><LockKeyhole size={15} /> Enter 提交 · 保留原答案</span>
        </div>}
        {validation && <p role="alert" className="validation">{validation}</p>}
      </form>}
      {response && <div ref={feedbackRef} tabIndex={-1} className="post-answer">
        {exam ? <div className="locked-message"><LockKeyhole size={17} /> 原答案已锁定。完成整份测验后可查看评分。</div> : <Feedback question={question} response={response} />}
        <div className="quiz-submit"><button className="button primary" type="button" onClick={(event) => onNext(event.detail === 0)}>{last ? "查看本轮成绩" : "下一题"}</button><span className="lock-note"><LockKeyhole size={15} /> 原答案已锁定 · Enter {last ? "查看成绩" : "下一题"}</span></div>
      </div>}
    </section>
    {!exam && <div className="quiz-scoreline">当前得分 <b>{score.correct}/{score.answered}</b> 整题 <span></span><b>{score.goodParts}/{score.answeredParts}</b> 细分</div>}
  </div>;
}

function PartFeedback({ part, response, correct, hand }: { part: Part; response: string; correct: boolean; hand: boolean }) {
  const rule = rules[part.rule];
  return <div className="part-feedback">
    <div className="part-head">
      <span className={correct ? "part-mark correct" : "part-mark incorrect"}>{correct ? <Check size={17} aria-label="正确" /> : <X size={17} aria-label="错误" />}</span>
      <strong>{part.prompt}</strong><span className="part-rule">{rule.name}</span>
      {legacySpoken(part, hand) && <Speak text={legacySpoken(part, hand)} label="听参考发音" />}
    </div>
    <dl>
      <div><dt>原答案</dt><dd className="answer-raw">{displayOriginal(response)}</dd></div>
      <div><dt>参考答案</dt><dd>{part.sound && !hand && <span lang="ko">[{part.sound}] </span>}<b>{part.answer}</b></dd></div>
    </dl>
    <p>{part.note || rule.text}</p><span className="rule-ref">{rule.ref}</span>
  </div>;
}

function Feedback({ question, response }: { question: Question; response: Submission }) {
  const graded = evaluate(question, response.original);
  const good = graded.filter(Boolean).length;
  const all = good === graded.length;
  return <div className="feedback">
    <div className={all ? "feedback-summary positive" : "feedback-summary"} role="status">
      {all ? <Check size={20} /> : <NotebookPen size={20} />}
      <b>{all ? "整题正确" : "本题有错项"}</b><span>细分 {good}/{graded.length}{question.kind === "hand" ? " · 手写自评" : ""}</span>
    </div>
    {question.parts.map((part, i) => <PartFeedback key={i} part={part} response={response.original[i]} correct={graded[i]} hand={question.kind === "hand"} />)}
  </div>;
}

function Results({ round, heading, onHome, onRetry }: { round: Round; heading: React.RefObject<HTMLHeadingElement | null>; onHome: () => void; onRetry: (ids: string[]) => void }) {
  const score = tally(round);
  const missed: string[] = [];
  const items = round.questionIds.flatMap((id) => {
    const question = getQuestion(id);
    const response = round.answers[id];
    if (!question || !response) return [];
    const graded = evaluate(question, response.original);
    graded.forEach((correct, index) => { if (!correct) missed.push(question.parts.length === 1 ? id : `${id}#${index}`); });
    return [{ question, response, hasMisses: !graded.every(Boolean) }];
  });
  return <>
    <PageTitle title="本轮成绩" detail={round.title} icon={<GraduationCap size={24} />} heading={heading} />
    <section className="surface result-card">
      <div className="result-scores">
        <div><span>整题</span><strong>{score.correct}<small> / {score.total}</small></strong><span>全部小项正确才计 1 题</span></div>
        <div><span>细分</span><strong>{score.goodParts}<small> / {score.parts}</small></strong><span>每个小项独立计分</span></div>
      </div>
      {round.mode === "exam" && <div className={score.correct >= 14 ? "exam-result passed" : "exam-result"}>{score.correct >= 14 ? "已达到结课目标 14/15" : `距离结课目标 14/15 还差 ${14 - score.correct} 题`}</div>}
      <div className="result-actions">{missed.length > 0 && <button type="button" className="button primary" onClick={() => onRetry(missed)}><RotateCcw size={17} /> 重练本轮错题</button>}<button type="button" className="button soft" onClick={onHome}>返回练习首页</button></div>
    </section>
    <section className="answer-review">
      <SectionHeading title="逐题回顾" />
      {items.map(({ question, response, hasMisses }, index) => <details className="surface review-card" key={question.id} open={hasMisses ? true : undefined}>
        <summary><span className={hasMisses ? "part-mark incorrect" : "part-mark correct"}>{hasMisses ? <X size={16} /> : <Check size={16} />}</span>
          <span>第 {index + 1} 题 · {question.parts.map((part) => part.prompt).join(" / ")}</span><ChevronDown size={16} />
        </summary>
        <Feedback question={question} response={response} />
      </details>)}
    </section>
  </>;
}
