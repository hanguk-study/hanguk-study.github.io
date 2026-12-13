const initials = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
const vowels = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
const finals = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const combinedVowels: Record<string, string> = {
  "ㅗㅏ": "ㅘ", "ㅗㅐ": "ㅙ", "ㅗㅣ": "ㅚ", "ㅜㅓ": "ㅝ", "ㅜㅔ": "ㅞ", "ㅜㅣ": "ㅟ", "ㅡㅣ": "ㅢ",
};
const combinedFinals: Record<string, string> = {
  "ㄱㅅ": "ㄳ", "ㄴㅈ": "ㄵ", "ㄴㅎ": "ㄶ", "ㄹㄱ": "ㄺ", "ㄹㅁ": "ㄻ",
  "ㄹㅂ": "ㄼ", "ㄹㅅ": "ㄽ", "ㄹㅌ": "ㄾ", "ㄹㅍ": "ㄿ", "ㄹㅎ": "ㅀ", "ㅂㅅ": "ㅄ",
};

function combine(initial: string, vowel: string, final = "") {
  return String.fromCodePoint(0xac00 + (initials.indexOf(initial) * 21 + vowels.indexOf(vowel)) * 28 + finals.indexOf(final));
}

function split(character: string) {
  const point = (character.codePointAt(0) ?? 0) - 0xac00;
  if (point < 0 || point >= 11172) return undefined;
  return { initial: initials[Math.floor(point / (21 * 28))], vowel: vowels[Math.floor(point / 28) % 21], final: finals[point % 28] };
}

export function appendHangul(value: string, key: string) {
  const last = value.at(-1) ?? "";
  const previous = split(last);
  const head = value.slice(0, -1);
  if (!previous) return vowels.includes(key) && initials.includes(last) ? head + combine(last, key) : value + key;
  const { initial, vowel, final } = previous;
  if (vowels.includes(key)) {
    if (final) {
      const [keep, carry] = Object.keys(combinedFinals).find((pair) => combinedFinals[pair] === final) ?? (" " + final);
      return head + combine(initial, vowel, keep.trim()) + combine(carry, key);
    }
    const joined = combinedVowels[vowel + key];
    return joined ? head + combine(initial, joined) : value + key;
  }
  if (finals.includes(key) && key) {
    const joined = final ? combinedFinals[final + key] : key;
    if (joined) return head + combine(initial, vowel, joined);
  }
  return value + key;
}

export function deleteHangul(value: string) {
  const glyph = value.at(-1) ?? "";
  const previous = split(glyph);
  const head = value.slice(0, -1);
  if (!previous) return head;
  const { initial, vowel, final } = previous;
  if (final) return head + combine(initial, vowel, Object.keys(combinedFinals).find((pair) => combinedFinals[pair] === final)?.[0] ?? "");
  const baseVowel = Object.keys(combinedVowels).find((pair) => combinedVowels[pair] === vowel)?.[0];
  return head + (baseVowel ? combine(initial, baseVowel) : initial);
}
