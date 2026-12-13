
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AudioLines, BookOpen, Check, Clock3, Ear, GraduationCap,
  Layers3, LibraryBig, MessageCircle, NotebookPen, PencilLine,
  Search, Shuffle, Volume2,
} from "lucide-react";
import { lessonIndex, lessons, sourceLinks, stages, type Lesson, type Line } from "../lib/course";
import { drawExercises, practiceModes, recommendation, type Mode } from "../lib/training";
import { corePractice, summarizeProgress, validProgress, type CourseProgressEvent, type CourseRound, type PracticeStatus, type RoundPlan } from "../lib/course-progress";
import { OutputTask, PracticeSession, type SessionData } from "./session";
import { LessonPractice } from "./lesson-practice";
import { Speak, stopCourseAudio } from "./speak";
import { useCourse } from "./use-course";
import { DeviceTools } from "./device-tools";
import { readLocal, writeLocal } from "./use-records";
import "./learning.css";

type Route = { page: "home" | "catalog" | "practice" | "progress" | "lesson" | "session"; lesson?: string };
const links = [
  { name: "学习路线", href: "#home", key: "home", icon: BookOpen },
  { name: "课程目录", href: "#catalog", key: "catalog", icon: LibraryBig },
  { name: "练习", href: "#practice", key: "practice", icon: PencilLine },
  { name: "我的进度", href: "#progress", key: "progress", icon: Layers3 },
] as const;
const practiceIcons = {
  mixed: Shuffle, words: NotebookPen, roman: AudioLines, listen: Ear, read: BookOpen,
  write: PencilLine, talk: MessageCircle, exam: GraduationCap,
};
const workspace = "korean.course.session.v1";
const preferences = "korean.course.level.v1";
const ratePreference = "korean.course.rate.v1";
const shortDate = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "numeric", day: "numeric" });

function routeFromHash(): Route {
  const [page, lesson] = location.hash.slice(1).split("/");
  if (page === "lesson") return { page, lesson };
  if (page === "catalog" || page === "practice" || page === "progress" || page === "session") return { page };
  return { page: "home" };
}

export default function KoreanCourse() {
  const [route, setRoute] = useState<Route>({ page: "home" });
  const [chosenLevel, setChosenLevel] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [rate, setRate] = useState(1);
  const [session, setSession] = useState<SessionData | null>(null);
  const { events, record } = useCourse();
  const progress = useMemo(() => summarizeProgress(events), [events]);
  const synced = session && progress.rounds.get(session.id);
  const active = session && synced ? { ...session, answers: { ...session.answers, ...synced.answers } } : session;
  const level = chosenLevel ?? lessonIndex.get(progress.latestLesson ?? "")?.level ?? 0;
  const lesson = route.lesson ? lessonIndex.get(route.lesson) : undefined;
  const next = recommendation(level, progress.completed, progress.latestLesson);
  const stageCount = lessons.filter((item) => item.level === level && progress.completed.has(item.id)).length;

  useEffect(() => {
    function readRoute() {
      stopCourseAudio();
      setRoute(routeFromHash());
      window.scrollTo(0, 0);
    }
    setChosenLevel(readLocal<number | null>(preferences, null));
    const previous = readLocal<SessionData | null>(workspace, null);
    if (previous && !previous.startedAt) {
      const at = new Date().toISOString();
      const { id, mode, level, topic, ids } = previous;
      const plan: CourseProgressEvent = { kind: "round", round: { id, mode, level, topic, ids, at }, at };
      if (validProgress(plan)) {
        const answers: CourseProgressEvent[] = Object.entries(previous.answers).map(([questionId, response]) =>
          ({ kind: "answer", roundId: id, questionId, response, at }));
        record([plan, ...answers.filter(validProgress)]);
        previous.startedAt = at;
        writeLocal(workspace, previous);
      }
    }
    setSession(previous);
    setRate(readLocal<number>(ratePreference, 1));
    readRoute();
    window.addEventListener("hashchange", readRoute);
    return () => window.removeEventListener("hashchange", readRoute);
  }, [record]);

  const openLessonId = lesson?.id;
  useEffect(() => {
    if (openLessonId) record({ kind: "view", lesson: openLessonId, at: new Date().toISOString() });
  }, [openLessonId, record]);

  function chooseLevel(nextLevel: number) {
    setChosenLevel(nextLevel);
    setQuery("");
    writeLocal(preferences, nextLevel);
  }

  function toggleRate() {
    const nextRate = rate === 1 ? 0.78 : 1;
    setRate(nextRate);
    writeLocal(ratePreference, nextRate);
  }

  function saveSession(value: SessionData) {
    setSession(value);
    writeLocal(workspace, value);
  }

  function start(mode: Mode, stage: number, topic?: string) {
    const recent = [...progress.rounds.values()]
      .filter((round) => round.mode === mode && round.level === stage && round.topic === topic)
      .sort((a, b) => b.lastActivity.localeCompare(a.lastActivity))
      .slice(0, 5).map((round) => round.ids);
    const ids = drawExercises(mode, stage, topic, recent).map((exercise) => exercise.id);
    if (!ids.length) return;
    const at = new Date().toISOString();
    const round: RoundPlan = { id: crypto.randomUUID(), mode, level: stage, topic, ids, at };
    record({ kind: "round", round, at });
    saveSession({ ...round, startedAt: at, position: 0, answers: {}, drafts: {}, finished: false });
    location.hash = "session";
    window.scrollTo(0, 0);
  }

  function openRound(round: CourseRound) {
    const position = round.ids.findIndex((id) => !round.answers[id]);
    const local = session?.id === round.id ? session : null;
    saveSession({
      id: round.id, mode: round.mode, level: round.level, topic: round.topic,
      ids: round.ids, startedAt: round.at, position: position < 0 ? round.ids.length - 1 : position,
      answers: round.answers, drafts: local?.drafts ?? {}, listenFormat: local?.listenFormat, finished: round.done,
    });
    location.hash = "session";
    window.scrollTo(0, 0);
  }

  const navCurrent = route.page === "lesson" ? "catalog" : route.page === "session" ? "practice" : route.page;
  return <div className="academy">
    <a className="skip-link" href="#course-main" onClick={(event) => { event.preventDefault(); document.getElementById("course-main")?.focus(); }}>跳到主要内容</a>
    <header className="learn-top">
      <div className="learn-top-inner">
        <a className="learn-brand" href="#home"><span className="brand-glyph" lang="ko">한</span><strong>韩语学习</strong></a>
        <nav aria-label="学习导航">
          {links.map(({ name, href, key, icon: Icon }) => <a className={navCurrent === key ? "active" : ""} key={key} href={href} aria-current={navCurrent === key ? "page" : undefined}><Icon size={17} />{name}</a>)}
        </nav>
        <button type="button" className="speed-switch" onClick={toggleRate} aria-pressed={rate !== 1} aria-label={rate === 1 ? "语速正常，切换慢速" : "语速较慢，切换正常"}><Volume2 size={17} /><span>{rate === 1 ? "正常语速" : "慢速播放"}</span></button>
      </div>
    </header>
    <main className="learn-shell" id="course-main" tabIndex={-1}>
      {route.page === "home" && <>
        <section className="learn-hero">
          <div className="hero-main">
            <div className="hero-kicker"><span lang="ko">한글</span><span></span> 从零开始 · TOPIK 6</div>
            <h1>从认识韩文，<br />到用韩语表达自己</h1>
            <p>先听懂、读懂，再把句子说出来、写下来。按自己的程度选课，在真实情境里练习韩语。</p>
            <div className="hero-buttons">
              <a className="learn-btn hero-primary" href={next ? `#lesson/${next.id}` : "#practice"}><BookOpen size={19} /> {next ? progress.visited.has(next.id) ? "继续学习" : "开始学习" : "开始复习"}</a>
              <a className="learn-btn hero-secondary" href="#catalog">浏览课程</a>
            </div>
          </div>
          <div className="hero-side">
            <div className="hangul-art" aria-hidden="true"><span lang="ko">가</span><span lang="ko">다</span><span lang="ko">나</span><i></i></div>
            <div className="continue-card">
              <span className="continue-label"><AudioLines size={17} /> {next && progress.visited.has(next.id) ? "继续上次课程" : next ? "推荐下一课" : "学习进度"}</span>
              <strong>{next?.title ?? "课程已完成"}</strong>
              <span>{next ? stages[next.level].name : stages[level].name} · {next?.skill ?? "到练习区复习"}</span>
            </div>
          </div>
        </section>
        <section className="learning-block" aria-labelledby="levels-heading">
          <div className="section-header"><div><h2 id="levels-heading">学习路线</h2><p>{lessons.length} 课，选择适合你的起点</p></div><a className="plain-link" href="#catalog">查看课程目录</a></div>
          <div className="home-stages">
            {stages.map((stage, index) => {
              const done = lessons.filter((item) => item.level === index && progress.completed.has(item.id)).length;
              return <a key={stage.name} href="#catalog" onClick={() => chooseLevel(index)} className={`level-tile tone-${index}${level === index ? " selected" : ""}`}>
                <span className="level-name">{stage.name}</span><strong>{stage.title}</strong><span className="level-count">{done} / 7 课</span>
                <progress className="learn-progress" value={done} max={7} aria-label={`${stage.name}课程进度`} />
              </a>;
            })}
          </div>
        </section>
        <section className="learning-block">
          <div className="section-header"><div><h2>练习</h2><p>挑一种能力练，或做一轮综合练习</p></div><a className="plain-link" href="#practice">全部练习模式</a></div>
          <div className="home-practice">
            {(["listen", "read", "write", "talk"] as const).map((mode) => {
              const Icon = practiceIcons[mode];
              return <button type="button" key={mode} className="practice-tile" onClick={() => start(mode, level)}>
                <span className={`skill-icon skill-${mode}`}><Icon size={21} /></span><strong>{practiceModes[mode].title}</strong>
                <small>{practiceModes[mode].caption}</small>
              </button>;
            })}
          </div>
        </section>
      </>}
      {route.page === "catalog" && <>
        <PageTitle title="课程目录" description="选一个适合自己的阶段，也可以按照感兴趣的课题学习。" />
        <div className="catalog-controls">
          <StagePicker level={level} choose={chooseLevel} />
          <label className="catalog-search"><Search size={18} /><input type="search" placeholder="搜索课题或词汇" aria-label="搜索课题或词汇" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        </div>
        <div className="section-header catalog-heading"><div><h2>{query.trim() ? "搜索结果" : `${stages[level].name} · ${stages[level].title}`}</h2><p>{query.trim() ? "在所有阶段查找" : stages[level].detail}</p></div><span>{stageCount} / 7 课已完成</span></div>
        <div className="lesson-list">
          {lessons.filter((item) => {
            const term = query.trim().toLowerCase();
            return term ? [item.title, item.skill, item.objective, ...item.words.flatMap((word) => [word.ko, word.zh])].some((field) => field.toLowerCase().includes(term)) : item.level === level;
          }).map((item) => <LessonTile item={item} done={progress.completedModes(item.id)} visited={progress.visited.has(item.id)} key={item.id} />)}
        </div>
        {query.trim() && !lessons.some((item) => [item.title, item.skill, item.objective, ...item.words.flatMap((word) => [word.ko, word.zh])].some((field) => field.toLowerCase().includes(query.trim().toLowerCase()))) && <p className="empty-lesson">没有找到相关课程，试试「问路」「写作」或一个韩文词。</p>}
      </>}
      {route.page === "lesson" && (lesson ? <LessonScreen key={lesson.id}
        item={lesson} rate={rate} finished={progress.completed.has(lesson.id)}
        readStatus={(mode) => progress.practice(lesson.id, mode)}
        onPractice={(mode) => start(mode, lesson.level, lesson.id)}
        onOpen={openRound}
        next={lessons[lessons.indexOf(lesson) + 1]} /> : <PageTitle title="未找到课程" description="可以从课程目录重新选择一个课题。" action={<a className="learn-btn primary" href="#catalog">课程目录</a>} />)}
      {route.page === "practice" && <>
        <PageTitle title="练习模式" description="先选程度，再选要练的能力。在课文页也可以只练当前课。" />
        <StagePicker level={level} choose={chooseLevel} />
        {active && !active.finished && <div className="unfinished"><Clock3 size={19} /><span>{practiceModes[active.mode].title} · 已答 {Object.keys(active.answers).length}/{active.ids.length}</span><a className="learn-btn secondary" href="#session">{synced?.done ? "查看已完成练习" : "继续这轮练习"}</a></div>}
        <div className="practice-grid">
          {(Object.keys(practiceModes) as Mode[]).filter((mode) => mode !== "exam" || level > 0).map((mode) => {
            const Icon = practiceIcons[mode];
            return <article className="practice-tile" key={mode}><span className={`skill-icon skill-${mode}`}><Icon size={23} /></span>
              <h2>{practiceModes[mode].title}</h2><p>{practiceModes[mode].caption}</p>
              <button type="button" className="learn-btn secondary" onClick={() => start(mode, level)}>开始{mode === "exam" ? "测验" : "练习"}</button>
            </article>;
          })}
          <article className="practice-tile"><span className="skill-icon skill-words"><AudioLines size={23} /></span><h2>发音专项</h2><p>英文拼读、收音音变、错题重练与既有发音记录</p><a className="learn-btn secondary" href="pronunciation.html">进入发音专项</a></article>
        </div>
        <p className="exam-footnote">TOPIK I 练听力与阅读，TOPIK II 加入写作。站内口说是独立练习。<a href={sourceLinks[0].url} target="_blank" rel="noreferrer">查看正式考试说明</a></p>
      </>}
      {route.page === "session" && (active ? <PracticeSession data={active} rate={rate} onChange={saveSession}
        onAnswer={(questionId, response) => record({ kind: "answer", roundId: active.id, questionId, response, at: new Date().toISOString() })}
        onRestart={() => start(active.mode, active.level, active.topic)} />
        : <PageTitle title="还没有进行中的练习" description="先选一个练习模式。" action={<a className="learn-btn primary" href="#practice">选择练习</a>} />)}
      {route.page === "progress" && <>
        <PageTitle title="我的进度" description="看已经学过的课，接着学，或回顾最近的练习。" action={next && <a className="learn-btn primary" href={`#lesson/${next.id}`}>继续学习</a>} />
        <div className="progress-overview">
          <div className="study-panel"><span>完成课程</span><strong>{progress.completed.size} / {lessons.length}</strong></div>
          <div className="study-panel"><span>练习轮数</span><strong>{progress.attempts.length}</strong></div>
          <div className="study-panel"><span>当前阶段</span><strong>{stages[level].name}</strong></div>
        </div>
        <div className="progress-layout">
          <section className="study-panel progress-tracks"><h2>各阶段完成度</h2>
            {stages.map((stage, i) => {
              const done = lessons.filter((item) => item.level === i && progress.completed.has(item.id)).length;
              return <a key={stage.name} className="progress-track" href="#catalog" onClick={() => chooseLevel(i)}><span>{stage.name}</span>
                <progress className="learn-progress" max={7} value={done} aria-label={`${stage.name} 完成 ${done} 课`} /><strong>{done} / 7</strong></a>;
            })}
          </section>
          <section className="study-panel attempt-history"><h2>未完成的练习</h2>
            {!progress.unfinished.length && <p>目前没有未完成的练习。</p>}
            {progress.unfinished.map((round) => <div className="attempt-row" key={round.id}>
              <div><strong>{practiceModes[round.mode].title}</strong>
                <span>{lessonIndex.get(round.topic ?? "")?.title ?? stages[round.level].name} · 已答 {round.answered}/{round.ids.length}</span></div>
              <button type="button" className="learn-btn secondary" onClick={() => openRound(round)}>继续答题</button>
            </div>)}
          </section>
        </div>
        <section className="learning-block">
          <div className="section-header"><div><h2>分课进度</h2><p>选一课查看完成项和逐题结果。</p></div></div>
          <StagePicker level={level} choose={chooseLevel} />
          <div className="lesson-list progress-lesson-list">{lessons.filter((item) => item.level === level).map((item) =>
            <LessonTile key={item.id} item={item} done={progress.completedModes(item.id)} visited={progress.visited.has(item.id)} />)}</div>
        </section>
        <section className="study-panel attempt-history learning-block"><h2>最近完成的练习</h2>
          {!progress.attempts.length && <p>完成一轮练习后，会在这里看到成绩。</p>}
          {progress.attempts.slice(0, 15).map((attempt) => {
            const details = progress.rounds.get(attempt.id);
            return <div className="attempt-row" key={attempt.id}>
              <div><strong>{practiceModes[attempt.mode].title}</strong><span>{lessonIndex.get(attempt.topic ?? "")?.title ?? stages[attempt.level].name}
                {" · "}{shortDate.format(new Date(attempt.at))}</span>
                <span>{attempt.score.total > 0 && `正确 ${attempt.score.correct}/${attempt.score.total}`}{attempt.score.selfTotal > 0 && ` 自评 ${attempt.score.selfCorrect}/${attempt.score.selfTotal}`}</span>
              </div>
              {details?.done && <button type="button" className="learn-btn secondary" onClick={() => openRound(details)}>查看答题记录</button>}
            </div>;
          })}
        </section>
      </>}
      <footer className="learn-footer">
        <div><span>韩语学习</span></div>
        <details><summary>课程与发音参考</summary><ul>{sourceLinks.map((source) => <li key={source.label}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}
          <li>课程、对话和练习为原创示例，发音由 Supertonic 2 合成。</li></ul></details>
        <DeviceTools />
      </footer>
    </main>
  </div>;
}

function PageTitle({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <header className="page-heading"><div><h1>{title}</h1><p>{description}</p></div>{action}</header>;
}

function StagePicker({ level, choose }: { level: number; choose: (level: number) => void }) {
  return <div className="stage-picker" aria-label="选择学习程度">
    {stages.map((stage, i) => <button type="button" aria-pressed={level === i} onClick={() => choose(i)} key={stage.name}>{stage.name}</button>)}
  </div>;
}

function LessonTile({ item, done, visited }: { item: Lesson; done: number; visited: boolean }) {
  const completed = done === corePractice.length;
  return <a className="lesson-tile" href={`#lesson/${item.id}`}>
    <span className={`lesson-mark tone-${item.level}`}>{completed ? <Check size={19} /> : <BookOpen size={19} />}</span>
    <div><div className="lesson-meta">{stages[item.level].name} · {item.skill}</div><h3>{item.title}</h3><p>{item.objective}</p></div>
    <span className="lesson-status"><strong>{completed ? "已完成" : visited || done ? "待完成" : "未开始"}</strong><small>{done}/{corePractice.length} 项</small></span>
  </a>;
}

const sections = [
  { id: "words", name: "单词", icon: NotebookPen },
  { id: "grammar", name: "语法与例句", icon: BookOpen },
  { id: "read", name: "听读", icon: Ear },
  { id: "write", name: "写作", icon: PencilLine },
  { id: "talk", name: "情境口说", icon: MessageCircle },
] as const;

function LessonScreen({ item, rate, finished, next, readStatus, onPractice, onOpen }: {
  item: Lesson; rate: number; finished: boolean; next?: Lesson; readStatus: (mode: Mode) => PracticeStatus;
  onPractice: (mode: Mode) => void; onOpen: (round: CourseRound) => void;
}) {
  const [section, setSection] = useState<(typeof sections)[number]["id"]>("words");
  const [translation, setTranslation] = useState(false);
  const title = sections.find((entry) => entry.id === section)?.name;
  return <>
    <a className="plain-link course-back" href="#catalog">课程目录</a>
    <div className="unit-heading"><div>
      <div className={`unit-level tone-${item.level}`}>{stages[item.level].name} · {item.skill}</div>
      <h1>{item.title}</h1><p>{item.objective}</p>
    </div>{finished && <span className="completed-chip"><Check size={16} /> 已完成</span>}</div>
    <div className="unit-layout">
      <div>
        <nav aria-label="课程内容" className="unit-tabs">
          {sections.map(({ id, name, icon: Icon }) => <button type="button" key={id} aria-pressed={section === id} onClick={() => { stopCourseAudio(); setSection(id); }}><Icon size={17} />{name}</button>)}
        </nav>
        <article className="study-panel unit-panel" key={section}>
          <h2>{title}</h2>
          {section === "words" && <div className="word-list">{item.words.map((line) => <AudioLine line={line} rate={rate} key={line.ko} />)}</div>}
          {section === "grammar" && <>
            <div className="grammar-note"><BookOpen size={19} /><p>{item.explanation}</p></div>
            <div className="word-list">{item.examples.map((line) => <AudioLine line={line} rate={rate} key={line.ko} showLabel />)}</div>
          </>}
          {section === "read" && <>
            <div className="reading-controls"><Speak text={item.text.map((line) => line.audio).join(" ")} rate={rate} label="听全文" />
              <button className="learn-btn secondary" type="button" aria-pressed={translation} onClick={() => setTranslation(!translation)}>{translation ? "隐藏中文" : "显示中文"}</button>
            </div>
            <div className="word-list reading-lines">{item.text.map((line) => <AudioLine line={line} rate={rate} key={line.ko} hideTranslation={!translation} />)}</div>
            <div className="reading-check"><div><strong>{item.level === 0 ? "随堂检查" : "读后检查"}</strong><p>{item.check.prompt}</p></div><button className="learn-btn primary" type="button" onClick={() => onPractice("read")}>{item.level === 0 ? "开始答题" : "开始阅读题"}</button></div>
          </>}
          {section === "write" && <OutputTask kind="write" prompt={item.writing.prompt} model={item.writing.model} rate={rate} />}
          {section === "talk" && <OutputTask kind="talk" prompt={item.speaking.prompt} cue={item.speaking.cue} model={item.speaking.model} rate={rate} />}
        </article>
      </div>
      <LessonPractice lesson={item.id} readStatus={readStatus} onStart={onPractice} onOpen={onOpen} next={next?.id} />
    </div>
  </>;
}

function AudioLine({ line, rate, hideTranslation = false, showLabel = false }: {
  line: Line; rate: number; hideTranslation?: boolean; showLabel?: boolean;
}) {
  return <div className="word-row"><div>
    <strong lang="ko">{line.ko}</strong>{!hideTranslation && <p>{line.zh}</p>}
  </div><Speak text={line.audio} rate={rate} compact={!showLabel} label={showLabel ? "听发音" : `听发音：${line.ko}`} /></div>;
}
