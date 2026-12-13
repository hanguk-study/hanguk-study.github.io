import { execFileSync } from "node:child_process";
import { audioKey } from "../src/lib/course";
import { speechEntries } from "../src/lib/audio-material";
import { pacedParts } from "../src/lib/listening";

const rate = 24000;
const directory = "public/korean-audio";
const silence = Buffer.alloc(Math.round(rate * .65) * 2);

function loadSegment(text: string) {
  const decoded = execFileSync("ffmpeg", ["-v", "error", "-i", `${directory}/${audioKey(text)}.mp3`,
    "-f", "s16le", "-ar", String(rate), "-ac", "1", "pipe:1"], { maxBuffer: 8 * 1024 * 1024 });
  const windowSize = Math.round(rate * .01);
  const active: number[] = [];
  for (let start = 0; start + windowSize * 2 <= decoded.length; start += windowSize * 2) {
    let power = 0;
    for (let i = 0; i < windowSize; i++) power += decoded.readInt16LE(start + i * 2) ** 2;
    if (Math.sqrt(power / windowSize) > 75) active.push(start);
  }
  if (active.length < 3) throw new Error(`No clear speech in ${text}`);
  const guard = windowSize * 2 * 5;
  return decoded.subarray(Math.max(0, active[0] - guard), Math.min(decoded.length, active.at(-1)! + guard));
}

for (const [key, { text }] of speechEntries()) {
  const parts = pacedParts(text);
  if (!parts.length) continue;
  const segments = parts.flatMap((part, i) => i === 0 ? [loadSegment(part)] : [silence, loadSegment(part)]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "s16le", "-ar", String(rate), "-ac", "1", "-i", "pipe:0",
    "-b:a", "40k", `${directory}/${key}-paced.mp3`], { input: Buffer.concat(segments) });
}
