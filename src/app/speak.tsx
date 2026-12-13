
import { useEffect, useRef, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { audioKey } from "../lib/course";
import { pacedParts } from "../lib/listening";

type Playback = {
  cancel: () => void;
};
let current: Playback | undefined;

export function stopCourseAudio() { current?.cancel(); }

export function Speak({ text, label = "听发音", rate = 1, compact = false }: {
  text: string; label?: string; rate?: number; compact?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const local = useRef<Playback | undefined>(undefined);

  useEffect(() => () => local.current?.cancel(), [text, rate]);

  function play() {
    if (playing) {
      local.current?.cancel();
      return;
    }
    current?.cancel();
    setFailed(false);
    setPlaying(true);
    const paced = pacedParts(text).length > 0;
    const audio = new Audio(`korean-audio/${audioKey(text)}${paced ? "-paced" : ""}.mp3`);
    audio.playbackRate = rate;
    let utterance: SpeechSynthesisUtterance | undefined;
    let triedFallback = false;
    const handle: Playback = { cancel: () => finish(false) };
    current = handle;
    local.current = handle;

    function finish(error: boolean) {
      if (local.current !== handle) return;
      local.current = undefined;
      if (current === handle) current = undefined;
      audio.pause();
      audio.onended = null;
      audio.onerror = null;
      if (utterance) window.speechSynthesis.cancel();
      setPlaying(false);
      setFailed(error);
    }

    function fallback() {
      if (local.current !== handle || triedFallback) return;
      triedFallback = true;
      if (paced) {
        finish(true);
        return;
      }
      const synth = window.speechSynthesis;
      const voice = synth?.getVoices().find((entry) => /^ko(?:-|$)/i.test(entry.lang));
      if (!voice) {
        finish(true);
        return;
      }
      utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = "ko-KR";
      utterance.rate = rate;
      utterance.onend = () => finish(false);
      utterance.onerror = () => finish(true);
      synth.speak(utterance);
    }

    audio.onended = () => finish(false);
    audio.onerror = fallback;
    void audio.play().catch(fallback);
  }

  return <span className={compact ? "speak-wrap speak-compact" : "speak-wrap"}>
    <button type="button" className="speak-button" aria-label={playing ? "停止发音" : label}
      title={playing ? "停止发音" : label} aria-pressed={playing} onClick={play}>
      {playing ? <Square size={16} fill="currentColor" /> : <Volume2 size={18} />}
      {!compact && <span>{playing ? "停止" : label}</span>}
    </button>
    {failed && <span role="status" className="audio-error">暂时无法播放，请再试一次。</span>}
  </span>;
}
