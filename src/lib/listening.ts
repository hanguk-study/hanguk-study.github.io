/** Comma-delimited single-syllable drills, as distinct from natural prose. */
export function isolatedSounds(text: string) {
  const pieces = text.trim().replace(/[.!?]$/, "").split(/,\s*/);
  return pieces.length > 1 && pieces.every((piece) => /^[가-힣]$/.test(piece)) ? pieces : [];
}

/** Preserve normal delivery within sentences, even when a passage also contains a drill. */
export function pacedParts(text: string) {
  const phrases = text.trim().split(/(?<=[.!?])\s+/);
  const drills = phrases.map(isolatedSounds);
  return drills.some((items) => items.length) ? phrases.flatMap((phrase, i) => drills[i].length ? drills[i] : [phrase]) : [];
}
