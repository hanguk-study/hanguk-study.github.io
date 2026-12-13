import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Download, HardDriveDownload, Upload } from "lucide-react";

const prefixes = ["korean.", "hangul."];
const ownKey = (key: string | null): key is string => !!key && prefixes.some((prefix) => key.startsWith(prefix));
const audioCache = "korean-audio-v1";

function exportBackup() {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (ownKey(key)) data[key] = localStorage.getItem(key) ?? "";
  }
  const stamp = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kuala_Lumpur" });
  const blob = new Blob([JSON.stringify({ app: "korean-learning", version: 1, savedAt: new Date().toISOString(), data }, null, 1)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `韩语学习-备份-${stamp}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}

/** Backup / restore of on-device progress, plus optional offline audio download. */
export function DeviceTools({ className = "" }: { className?: string }) {
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [audio, setAudio] = useState<{ done: number; total: number } | null>(null);
  const [offline, setOffline] = useState<boolean | null>(null);

  useEffect(() => {
    void navigator.storage?.persist?.();
    if (!("caches" in window)) return;
    void (async () => {
      try {
        const list: string[] = await (await fetch("audio-list.json")).json();
        const cache = await caches.open(audioCache);
        const keys = await cache.keys();
        setOffline(keys.length >= list.length);
      } catch { setOffline(false); }
    })();
  }, []);

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    try {
      const parsed = JSON.parse(await chosen.text());
      if (parsed?.app !== "korean-learning" || !parsed.data || typeof parsed.data !== "object") throw new Error();
      const entries = Object.entries(parsed.data as Record<string, unknown>).filter(([key, value]) => ownKey(key) && typeof value === "string");
      if (!entries.length) throw new Error();
      if (!confirm(`导入 ${new Date(parsed.savedAt).toLocaleString("zh-CN", { timeZone: "Asia/Kuala_Lumpur" })} 的备份？手机上现有的进度会被覆盖。`)) return;
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (ownKey(key)) localStorage.removeItem(key);
      }
      for (const [key, value] of entries) localStorage.setItem(key, value as string);
      location.reload();
    } catch {
      setMessage("这个文件不是有效的韩语学习备份。");
    }
  }

  async function downloadAudio() {
    if (!("caches" in window)) { setMessage("这个浏览器不支持离线音频。"); return; }
    try {
      const list: string[] = await (await fetch("audio-list.json", { cache: "no-store" })).json();
      const cache = await caches.open(audioCache);
      const have = new Set((await cache.keys()).map((request) => new URL(request.url).pathname.split("/").pop()));
      const missing = list.filter((name) => !have.has(name));
      let done = list.length - missing.length;
      setAudio({ done, total: list.length });
      let next = 0;
      async function worker() {
        while (next < missing.length) {
          const name = missing[next++];
          const url = new URL(`korean-audio/${name}`, document.baseURI).href;
          const response = await fetch(url);
          if (response.ok) await cache.put(url, response);
          setAudio({ done: ++done, total: list.length });
        }
      }
      await Promise.all(Array.from({ length: 6 }, worker));
      setOffline(true);
      setMessage("全部发音已下载，没有网络也能播放。");
    } catch {
      setMessage("下载中断了，请连上网络后再点一次，会从中断处继续。");
    } finally {
      setAudio(null);
    }
  }

  return <div className={`device-tools ${className}`}>
    <span className="device-note">进度只保存在这台设备上</span>
    <button type="button" onClick={exportBackup}><Download size={15} />导出备份</button>
    <button type="button" onClick={() => file.current?.click()}><Upload size={15} />导入备份</button>
    <input ref={file} type="file" accept="application/json,.json" hidden onChange={(event) => void importBackup(event)} />
    {offline === false && <button type="button" disabled={!!audio} onClick={() => void downloadAudio()}>
      <HardDriveDownload size={15} />{audio ? `下载发音 ${audio.done}/${audio.total}` : "下载发音供离线使用（约 17 MB）"}
    </button>}
    {offline && <span className="device-note">发音已可离线播放</span>}
    {message && <span className="device-message" role="status">{message}</span>}
  </div>;
}
