
import { Delete, Keyboard } from "lucide-react";
import { useState } from "react";
import { appendHangul, deleteHangul } from "../lib/hangul";

const rows = ["ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ", "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ", "ㅋㅌㅊㅍㅠㅜㅡ", "ㅃㅉㄸㄲㅆㅒㅖ"];

export function HangulKeys({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  return <div className="hangul-keys">
    <button type="button" className="learn-btn secondary" aria-expanded={open} onClick={() => setOpen(!open)}><Keyboard size={17} />{open ? "收起韩文键盘" : "打开韩文键盘"}</button>
    {open && <div className="key-pad" aria-label="韩文字母输入">
      {rows.map((row) => <div className="key-row" key={row}>
        {[...row].map((letter) => <button type="button" key={letter} lang="ko" onClick={() => onChange(appendHangul(value, letter))}>{letter}</button>)}
      </div>)}
      <div className="key-row">
        <button type="button" onClick={() => onChange(value + " ")}>空格</button>
        <button type="button" aria-label="删除最后一个字母" onClick={() => onChange(deleteHangul(value))}><Delete size={16} /></button>
      </div>
      <p>从答案末尾输入，辅音与元音会自动合成韩文字。</p>
    </div>}
  </div>;
}
