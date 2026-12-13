import { isolatedSounds } from "./listening";
import type { AnswerFormat, Exercise } from "./training";

export function questionFormat(exercise: Exercise, format: AnswerFormat) {
  const skill = exercise.skill;
  const sounds = exercise.audio ? isolatedSounds(exercise.audio) : [];
  const letter = /^[ㄱ-ㅎㅏ-ㅣ]$/.test(exercise.expected);
  const vowel = /^[ㅏ-ㅣ]$/.test(exercise.expected);
  if (exercise.pair) {
    const latin = skill === "roman" || format === "roman";
    const letters = exercise.pair.every((item) => /^[ㄱ-ㅎㅏ-ㅣ]$/.test(item.expected));
    const unit = latin ? "罗马字" : skill === "words" && letters ? "韩文字母" : "韩文";
    return {
      title: skill === "listen" ? "依次听两段录音，写出两项答案" : skill === "roman" ? "按顺序写出两项的罗马字读音" : "按左右提示，依次填写两项" + unit,
      stimulus: skill === "listen" ? undefined : exercise.prompt,
      help: "用" + unit + "作答，两项之间用空格或 / 分开。",
      label: "我的" + unit + "答案", placeholder: "第一项 / 第二项",
    };
  }
  if (skill === "roman") return {
    title: vowel ? "写出这个元音的罗马字" : isolatedSounds(exercise.prompt).length ? "按顺序写出每个音节的罗马字" : "看韩文，写出实际读音",
    stimulus: exercise.prompt,
    help: "用英文字母作答。不同音节可用空格分开，例如 ba bo。单词按本站的实际发音拼法填写。",
    label: "我的罗马字答案", placeholder: "例如 ba bo",
  };
  if (skill === "listen") {
    const unit = /^[가-힣]$/.test(exercise.expected);
    const title = sounds.length ? `听写 ${sounds.length} 个音节` : unit ? "听写 1 个音节" : /[.?!]$/.test(exercise.expected.trim()) ? "听写整句话" : /\s/.test(exercise.expected.trim()) ? "听写韩语短语" : "听写韩语单词";
    return format === "roman" ? {
      title,
      help: sounds.length ? "听完后，按顺序填罗马字，每个音节用空格分开。例：ba bo bu。" : "用英文字母写出听到的读音，例如 ga。",
      label: "我的罗马字答案", placeholder: sounds.length ? "例如 ba bo bu" : "例如 ga",
    } : {
      title,
      help: sounds.length
        ? "听完后，按顺序填完整的韩文音节，每个音节用空格分开。例：바 보 부。"
        : unit ? "填 1 个完整的韩文音节。例：听到 ma 时写 마（ㅁ＋ㅏ）。" : "写出听到的韩文原词或整句话。可以按原句加空格。",
      label: "我的韩文答案", placeholder: sounds.length ? "例如 가 나 다" : unit ? "填 1 个完整韩字" : "填写韩文",
    };
  }
  if (skill === "words") {
    const [clue] = exercise.prompt.split(/[，,]\s*听\s+/);
    return letter ? {
      title: vowel ? "填 1 个韩文元音字母" : "填 1 个韩文辅音字母",
      stimulus: vowel ? `罗马字提示：${clue}` : clue,
      help: vowel ? exercise.expected === "ㅑ" ? "只填元音本身。例如 eo 对应 ㅓ；어 是加了 ㅇ 的完整音节。"
        : "只填元音本身。例如 ya 对应 ㅑ；야 是加了 ㅇ 的完整音节。"
        : exercise.expected === "ㅁ" ? "只填辅音本身。例如「니은」对应 ㄴ。可以用下方的韩文键盘。"
        : "只填辅音本身。例如「미음」对应 ㅁ。可以用下方的韩文键盘。",
      label: "我的字母答案", placeholder: "填 1 个韩文字母",
    } : {
      title: "根据提示写出韩文",
      stimulus: exercise.prompt, help: "填完整的韩语单词或短语。遇到数量提示也要写上量词。",
      label: "我的韩文答案", placeholder: "填写韩语单词或短语",
    };
  }
  if (skill === "read") {
    if (exercise.lesson.level === 0) {
      const oneSyllable = /^[가-힣]$/.test(exercise.expected);
      return {
        title: exercise.prompt,
        help: exercise.lesson.id === "consonants" ? "把 ㅁ 写在上面、ㅗ 写在下面。答案框只填组合后的 1 个字。"
          : letter ? "只填 1 个韩文字母。" : oneSyllable ? "只填 1 个完整的韩文音节。" : "按题意，用韩文写出实际读音。",
        label: letter ? "我的字母答案" : "我的韩文答案",
        placeholder: oneSyllable ? "填 1 个完整韩字" : "填写韩文",
      };
    }
    const han = /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(exercise.expected);
    const chinese = /\p{Script=Han}/u.test(exercise.expected);
    const alternatives = exercise.alternatives ?? [];
    const either = (han && alternatives.some((word) => /\p{Script=Han}/u.test(word))) || (chinese && alternatives.some((word) => /[가-힣]/.test(word)));
    return {
      title: exercise.prompt,
      help: either ? "读短文，填关键词。可用韩语或简短中文。"
        : han ? letter ? "从短文找出线索，填一个韩文字母。" : "读短文，按要求填韩语关键词或短语。"
          : "读短文，用简短答案回应题目。",
      label: "我的阅读答案", placeholder: han && !either ? "填写韩语答案" : "填写简短答案",
    };
  }
  return {
    title: exercise.prompt,
    help: skill === "write" ? "用韩文写下来，也可以先在纸上写。完成后看范例自评。"
      : "听对方说什么，再用韩语开口回应。可录音回听并对照示范。",
    label: "我的答案", placeholder: "",
  };
}
