import { questions } from "./bank";
import { isolatedSounds } from "./listening";

export type RomanAnswer = { expected: string; alternatives: string[] };
const consonants = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
const vowels = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
const vowelLetters = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
const spellings = new Map<string, RomanAnswer>();

for (const question of questions) {
  if (question.kind !== "sound") continue;
  for (const part of question.parts) {
    if (!/^[가-힣]+$/.test(part.prompt) || !/^[a-z]+$/.test(part.answer) || spellings.has(part.prompt)) continue;
    spellings.set(part.prompt, { expected: part.answer, alternatives: part.aliases });
  }
}

// Course words with a checked reference spelling. Where useful, accept both
// practice transcription and the official form that omits automatic tensing.
const references = `
반갑습니다 bangapsseumnida bangapseumnida|보다 boda|세 시 sesi|쉬다 swida|한 그릇 hangeureut|두 잔 dujan
역 yeok|건너편 geonneopyeon|공부하다 gongbuhada|환불 hwanbul|작다 jaktta jakda
지난주 jinanju|약속 yakssok yaksok|다음에 daeume|변경 byeongyeong|연락처 yeollakcheo|가능하다 ganeunghada
열 yeol|목 mok|가깝다 gakkaptta gakkapda|걸리다 geollida|들어가다 deureogada|조용하다 joyonghada
산책 sanchaek|경험 gyeongheom|잠깐 jamkkan|일찍 iljjik|혼잡하다 honjapada honjaphada
변경되다 byeongyeongdoeda|부탁하다 butakada butakhada|경치 gyeongchi|소개하다 sogaehada
접수 jeopssu jeopsu|참가자 chamgaja|누락 nurak|예를 들다 yereuldeulda|도움이 되다 doumidoeda
시범 운영 sibeomunyeong|확대 hwakttae hwakdae|닫다 dattta datda|닫히다 dachida|대안 daean|원칙 wonchik
증가 jeungga|격차 gyeokcha|접근성 jeopkkeunseong jeopgeunseong|선택 seontaek|재검토 jaegeomto|잠정적 jamjeongjeok
등록 deungnok|제출하다 jechulhada|관련성 gwallyeonseong|한계 hangye|형평성 hyeongpyeongseong|지원 대상 jiwondaesang
일정 조정 iljeongjojeong|조건 jogeon|우선순위 useonsunwi|대표성 daepyoseong|분모 bunmo
실효성 silhyoseong|보완책 bowanchaek|회신 hoesin|처리 결과 cheorigyeolgwa|반론 ballon|타당성 tadangseong
섣부르다 seotppureuda seotbureuda|회의적이다 hoeuijeogida hoeijeogida|엇갈리다 eotkkallida eotgallida
학습 데이터 haksseupdeiteo hakseupdeiteo|개인 정보 gaeinjeongbo|양립하다 yangnipada yangniphada
격식 gyeokssik gyeoksik|정중하다 jeongjunghada|핵심 논지 haekssimnonji haeksimnonji|지속 가능성 jisokganeungseong jisokkkaneungseong|시범 사업 sibeomsaeop
아이 ai|오이 oi|여우 yeou|가방 gabang|외국 oeguk|의자 uija|위치 wichi
책 chaek|까치 kkachi|짜다 jjada|읽다 iktta ikda|값 gap|값이 gapssi
먹는 meongneun|국물 gungmul|신라 silla|싫네 sille|읽히니 ilkini ilkhini|넓혀요 neolpyeoyo neolphyeoyo
안녕하세요 annyeonghaseyo|이름 ireum|학생 hakssaeng haksaeng|말레이시아 malleisia|사람 saram|친구 chingu|영화 yeonghwa
한 시 hansi|두 시 dusi|오전 ojeon|오후 ohu|일어나다 ireonada|가다 gada|운동하다 undonghada|학교 hakkyo hakgyo
비빔밥 bibimbap|김치 gimchi|은행 eunhaeng|오른쪽 oreunjjok|왼쪽 oenjjok|어제 eoje|오늘 oneul|내일 naeil|만나다 mannada
사이즈 saijeu|영수증 yeongsujeung|교환 gyohwan|이번 주 ibeonju|일정 iljjeong iljeong|예약 yeyak|전화번호 jeonhwabeonho
감기 gamgi|기침 gichim|약국 yakkuk yakguk|지하철 jihacheol|버스 beoseu|편리하다 pyeollihada
사진 sajin|도서관 doseogwan|기다리다 gidarida|취미 chwimi|여행 yeohaeng|처음 cheoeum
순서 sunseo|마치다 machida|돌아가다 doragada|준비 junbi|우산 usan|비록 birok
전하다 jeonhada|알리다 allida|내용 naeyong|요리 yori|기억 gieok|기회 gihoe|신청 sincheong|무료 muryo|마감 magam
제출 jechul|자료 jaryo|대신 daesin|의견 uigyeon|이유 iyu|습관 seupkkwan seupgwan
보도 bodo|발표 balpyo|조사 josa|보이다 boida|조치 jochi|지연 jiyeon|우선 useon|예외 yeoe
비율 biyul|감소 gamso|유지 yuji|반면 banmyeon|비용 biyong|효율 hyoyul|일단 ildan|부담 budam|공유 gongyu
서류 seoryu|확인 hwagin|처리하다 cheorihada
가설 gaseol|대상 daesang|표본 pyobon|정책 jeongchaek|도입 doip|부작용 bujagyong
합의 habui habi|조정 jojeong|범위 beomwi|근거 geungeo|변수 byeonsu|추세 chuse
논설 nonseol|취지 chwiji|한편 hanpyeon|문의 munui muni|첨부 cheombu|오류 oryu|논점 nonjjeom nonjeom|완화 wanhwa|제한하다 jehanhada
간과하다 gangwahada|겉으로 geoteuro|전제 jeonje|공통점 gongtongjjeom gongtongjeom|타당하다 tadanghada|관점 gwanjjeom gwanjeom
알고리즘 algorijeum|편향 pyeonhyang|검증 geomjeung|권리 gwolli|공익 gongik|침해 chimhae
구어 gueo|문어 muneo|간결하다 gangyeolhada|구성 guseong|해결 방안 haegyeolbangan|방안 bangan|실천 silcheon
현황 hyeonhwang|평가 pyeongkka pyeongga|평가 지표 pyeongkkajipyo pyeonggajipyo|확대 여부 hwakttaeyeobu hwakdaeyeobu|근거 자료 geungeojaryo
`;

for (const row of references.trim().split(/\s*\n\s*|\|/)) {
  const [ko, latin, ...alternatives] = row.trim().split(/\s+(?=[a-z])/);
  if (!ko || !latin) continue;
  const previous = spellings.get(ko);
  spellings.set(ko, { expected: latin, alternatives: [...new Set([...alternatives, ...(previous?.alternatives ?? [])])] });
}

export function romanAnswer(text: string): RomanAnswer | undefined {
  const spelling = text.trim().replace(/[.!?]$/, "");
  const group = isolatedSounds(text);
  if (group.length) {
    const parts = group.map(romanAnswer);
    if (parts.some((part) => !part)) return undefined;
    return { expected: parts.map((part) => part!.expected).join(" "), alternatives: [] };
  }
  const vowel = vowels[vowelLetters.indexOf(spelling)];
  if (vowel) return { expected: vowel, alternatives: [] };
  if (/^[가-힣]$/.test(spelling)) {
    const offset = spelling.charCodeAt(0) - 0xac00;
    if (offset % 28 === 0) return { expected: consonants[Math.floor(offset / 588)] + vowels[Math.floor(offset / 28) % 21], alternatives: [] };
  }
  return spellings.get(spelling);
}
