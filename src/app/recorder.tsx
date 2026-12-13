
import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { stopCourseAudio } from "./speak";

export function Recorder() {
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const url = useRef("");
  const mounted = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<"idle" | "asking" | "recording">("idle");
  const [recording, setRecording] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
      stream.current?.getTracks().forEach((track) => track.stop());
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, []);

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("此浏览器无法录音，可以先开口练习，再听参考答案。");
      return;
    }
    setStatus("asking");
    stopCourseAudio();
    try {
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        input.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = input;
      const device = new MediaRecorder(input);
      const chunks: Blob[] = [];
      recorder.current = device;
      device.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      device.onstop = () => {
        window.clearTimeout(timer.current);
        input.getTracks().forEach((track) => track.stop());
        recorder.current = null;
        if (!mounted.current) return;
        setStatus("idle");
        if (!chunks.length) return;
        if (url.current) URL.revokeObjectURL(url.current);
        url.current = URL.createObjectURL(new Blob(chunks, { type: device.mimeType }));
        setRecording(url.current);
      };
      device.onerror = () => {
        input.getTracks().forEach((track) => track.stop());
        if (mounted.current) {
          setStatus("idle");
          setError("这一段录音未保存，请再试一次。");
        }
      };
      device.start();
      setStatus("recording");
      timer.current = window.setTimeout(() => { if (device.state === "recording") device.stop(); }, 120000);
    } catch {
      stream.current?.getTracks().forEach((track) => track.stop());
      if (mounted.current) {
        setStatus("idle");
        setError("无法使用麦克风。你仍可以开口练习并听参考答案。");
      }
    }
  }

  return <div className="record">
    <button type="button" className="learn-btn secondary" disabled={status === "asking"} onClick={() => status === "recording" ? recorder.current?.stop() : void start()}>
      {status === "recording" ? <Square size={17} /> : <Mic size={17} />}
      {status === "recording" ? "停止录音" : status === "asking" ? "等待麦克风权限" : recording ? "重新录音" : "录音回听"}
    </button>
    <span>录音仅在当前页面回放</span>
    {error && <p role="status">{error}</p>}
    {recording && <audio controls src={recording} aria-label="播放你的录音" onPlay={stopCourseAudio} />}
  </div>;
}
