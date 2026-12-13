export const pronunciationSource = "https://www.korean.go.kr/front/page/pageView.do?page_id=P000097";
export const romanizationSource = "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000241560";
export const liquidSource = "https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=261&qna_seq=327963";

export const lessons = [
  "基础元音", "声母与辅音", "带 y 的元音", "音节拼读", "单收音入门", "七种收音",
  "连音", "紧音", "复合元音", "双收音", "双收音连音", "发音变化",
];

export const rules = {
  vowels: { name: "基础元音", ref: "罗马字表记法第 2 章", text: "按题面区分 ㅓ eo、ㅗ o、ㅜ u、ㅡ eu；ㅐ 写 ae，ㅔ 写 e。" },
  initial: { name: "起始辅音", ref: "罗马字表记法第 2 章", text: "用罗马字起音写法：ㄱ/ㄷ/ㅂ 是 g/d/b，ㅋ/ㅌ/ㅍ 是 k/t/p；ㄹ 在元音前写 r，起首的 ㅇ 不写。" },
  y: { name: "带 y 的元音", ref: "罗马字表记法第 2 章", text: "注意 ㅑ ya、ㅕ yeo、ㅛ yo、ㅠ yu。先辨认元音，再接上起始辅音。" },
  syllable: { name: "音节拼读", ref: "罗马字表记法第 2 章", text: "将声母、元音和可能出现的收音按顺序合读。音节开头的 ㅇ 不发音。" },
  final: { name: "收音归并", ref: "标准发音法第 8–9 项", text: "词末收音只有 [ㄱ·ㄴ·ㄷ·ㄹ·ㅁ·ㅂ·ㅇ] 七类，练习写 k·n·t·l·m·p·ng。收音 ㅅ、ㅆ、ㅈ、ㅊ、ㅌ、ㅎ 归为 [ㄷ]。" },
  linking: { name: "普通连音", ref: "标准发音法第 13 项", text: "单收音接元音开头的助词、词尾或后缀时，原收音移到后一音节作声母。先看后面是否是元音。" },
  tense: { name: "紧音", ref: "标准发音法第 23–25 项；罗马字表记法第 2 章", text: "ㄲ·ㄸ·ㅃ·ㅆ·ㅉ 写 kk·tt·pp·ss·jj。遇到紧音化的题，也按实际听到的紧音输入。" },
  diphthong: { name: "复合元音", ref: "罗马字表记法第 2 章", text: "ㅘ wa、ㅙ wae、ㅚ oe、ㅝ wo、ㅞ we、ㅟ wi、ㅢ ui。字母辨认题按标准拼法作答。" },
  cluster: { name: "词末双收音", ref: "标准发音法第 10–11 项", text: "本题看单独读法。ㄳ·ㄵ·ㄼ·ㄽ·ㄾ·ㅄ 分别常读 k·n·l·l·l·p；ㄺ·ㄻ·ㄿ 分别常读 k·m·p。ㄶ、ㅀ 单独读时分别保留 ㄴ、ㄹ。밟- 在辅音前和个别 넓- 词形有例外。" },
  clusterLink: { name: "双收音连音", ref: "标准发音法第 14 项", text: "遇到元音开头的助词或词尾，双收音通常让前一个留在上一音节，后一个移到下一音节。双收音中的 ㅅ 在这里读 [ㅆ]，含 ㅎ 的组合另有规则。" },
  drop: { name: "ㅎ 脱落", ref: "标准发音法第 12 项第 4 款", text: "ㅎ、ㄶ、ㅀ 后接元音开头的词尾或后缀时，ㅎ 不发音。ㄶ 或 ㅀ 留下的 ㄴ 或 ㄹ 随后连音。" },
  aspiration: { name: "送气音化", ref: "标准发音法第 12 项第 1 款", text: "收音和 ㅎ 相遇时，相关辅音合读为 ㅋ、ㅌ、ㅍ 或 ㅊ。ㄺ 或 ㄼ 后接 ㅎ 时保留前面的 ㄹ，分别由 ㄱ 或 ㅂ 与 ㅎ 合成 ㅋ 或 ㅍ。" },
  nasal: { name: "鼻音化与 ㄶ 的读法", ref: "标准发音法第 12、18 项", text: "ㄱ·ㄷ·ㅂ 类收音在 ㄴ·ㅁ 前通常变 [ㅇ·ㄴ·ㅁ]。单 ㅎ 在 ㄴ 前读 [ㄴ]；ㄶ 在 ㄴ 前去掉 ㅎ，保留收音 ㄴ。" },
  liquid: { name: "流音化", ref: "标准发音法第 12 项第 3 款、第 20 项", text: "本组 ㄴ 与 ㄹ 相邻时都读 [ㄹㄹ]，写作 ll。ㅀ 遇到 ㄴ 时先去掉 ㅎ，再由 ㄹ 和 ㄴ 流音化。" },
  hiss: { name: "ㅎ 与 ㅅ 的紧音化", ref: "标准发音法第 12 项第 2 款", text: "ㅎ、ㄶ、ㅀ 后接 ㅅ 时，ㅅ 读 [ㅆ]。ㄶ、ㅀ 原有的 ㄴ、ㄹ保留。" },
  palatal: { name: "腭化", ref: "标准发音法第 17 项", text: "ㄷ、ㅌ 收音接以 ㅣ 开头的助词或后缀时读作 [ㅈ]、[ㅊ]；ㄷ 后接后缀 -히- 时，合读 [치]。" },
  writing: { name: "手写辨认", ref: "罗马字表记法第 2 章及对应发音规则", text: "在纸上写好后显示答案，自评时核对每个音节和字母的位置。" },
} as const;

export type Rule = keyof typeof rules;
export type Part = { prompt: string; sound: string; answer: string; aliases: string[]; rule: Rule; note?: string };
export type Question = { id: string; lesson: number; parts: Part[]; kind: "sound" | "letter" | "hand"; priority?: boolean };

const bank: Question[] = [];

function add(lesson: number, rule: Rule, rows: string, kind: Question["kind"] = "sound") {
  const first = bank.filter((question) => question.lesson === lesson).length;
  rows.trim().split("\n").forEach((line, i) => {
    const parts = line.trim().split("|").map((value): Part => {
      const [prompt, pronunciation, note] = value.trim().split(";");
      const [sound, spelling] = pronunciation.split("=");
      const [answer, ...aliases] = (spelling ?? sound).split(",");
      return { prompt, sound: spelling ? sound : "", answer, aliases, rule, note };
    });
    bank.push({ id: `l${lesson}-${first + i + 1}`, lesson, parts, kind });
  });
}

add(1, "vowels", `
ㅏ;a|ㅓ;eo
ㅗ;o|ㅜ;u
ㅡ;eu|ㅣ;i
ㅐ;ae|ㅔ;e
ㅓ;eo
ㅏ;a|ㅡ;eu|ㅣ;i
ㅔ;e|ㅐ;ae|ㅏ;a
ㅜ;u|ㅗ;o|ㅓ;eo
ㅣ;i|ㅔ;e
ㅓ;eo|ㅐ;ae|ㅡ;eu
`, "letter");
add(1, "writing", `
a / eo;ㅏ / ㅓ
ae / e / eu;ㅐ / ㅔ / ㅡ
`, "hand");
add(2, "initial", `
ㄱ;g|ㅋ;k
ㄷ;d|ㅌ;t
ㅂ;b|ㅍ;p
ㅈ;j|ㅊ;ch
ㄴ;n|ㄹ;r|ㅁ;m
ㅅ;s|ㅎ;h
ㅁ;m|ㅂ;b|ㅍ;p
ㅅ;s|ㅈ;j|ㅊ;ch
ㄹ;r|ㄴ;n
ㄱ;g|ㄷ;d|ㅂ;b
ㅌ;t|ㅋ;k|ㅊ;ch
`, "letter");
add(2, "writing", "g / k / n;ㄱ / ㅋ / ㄴ", "hand");
add(3, "y", `
ㅑ;ya|ㅕ;yeo
ㅛ;yo|ㅠ;yu
야;야=ya|여;여=yeo
요;요=yo|유;유=yu
냐;냐=nya|녀;녀=nyeo
뇨;뇨=nyo|뉴;뉴=nyu
랴;랴=rya|려;려=ryeo
료;료=ryo|류;류=ryu
ㅑ;ya|ㅛ;yo|ㅠ;yu
ㅕ;yeo|ㅑ;ya|ㅛ;yo
`, "letter");
add(3, "writing", "ya / yeo / yo / yu;야 / 여 / 요 / 유", "hand");
add(4, "syllable", `
가;가=ga|거;거=geo|고;고=go
나;나=na|너;너=neo|누;누=nu
대;대=dae|데;데=de
버;버=beo|보;보=bo|부;부=bu
하나;하나=hana|나무;나무=namu
우리;우리=uri|바다;바다=bada
가게;가게=gage|나비;나비=nabi
미소;미소=miso|사자;사자=saja
파도;파도=pado|포도;포도=podo
지도;지도=jido|하루;하루=haru
`);
add(4, "writing", "nabi / bada;나비 / 바다", "hand");
add(5, "final", `
눈;눈=nun|문;문=mun
밤;밤=bam|봄;봄=bom
말;말=mal|물;물=mul
공;공=gong|방;방=bang
밥;밥=bap|입;입=ip
먹;먹=meok|국;국=guk
옷;옫=ot|낮;낟=nat
꽃;꼳=kkot|끝;끋=kkeut
잎;입=ip|앞;압=ap
부엌;부억=bueok|턱;턱=teok
`);
add(5, "writing", "bam（夜晚）/ mun（门）;밤 / 문", "hand");
add(6, "final", `
밖;박=bak|깎;깍=kkak
있;읻=it|옷;옫=ot
낫;낟=nat|낮;낟=nat|낯;낟=nat
밭;받=bat|팥;팓=pat
빛;빋=bit|빚;빋=bit
잎;입=ip|앞;압=ap|밥;밥=bap
만;만=man|말;말=mal|맘;맘=mam
강;강=gang|간;간=gan|갈;갈=gal
ㄲ;ㄱ=k|ㅆ;ㄷ=t|ㅍ;ㅂ=p
ㅊ;ㄷ=t|ㅋ;ㄱ=k|ㅌ;ㄷ=t
`);
add(6, "writing", "ot（衣服）/ kkot（花）;옷 / 꽃", "hand");
add(7, "linking", `
옷이;오시=osi|옷을;오슬=oseul
밥이;바비=babi|밥을;바블=babeul
꽃이;꼬치=kkochi|꽃을;꼬츨=kkocheul
책이;채기=chaegi|책을;채글=chaegeul
집이;지비=jibi|집에;지베=jibe
낮에;나제=naje|빚이;비지=biji
밖에;바께=bakke|밖을;바끌=bakkeul
잎이;이피=ipi|앞에;아페=ape
국에;구게=guge|먹어요;머거요=meogeoyo
부엌에;부어케=bueoke|밭에;바테=bate
있어;이써=isseo|씻어;씨서=ssiseo
`);
add(7, "writing", "osi（衣服＋主格助词）/ bakke（外面＋에）;옷이 / 밖에", "hand");
add(8, "tense", `
까;까=kka|카;카=ka|가;가=ga
따;따=tta|타;타=ta|다;다=da
빠;빠=ppa|파;파=pa|바;바=ba
싸;싸=ssa|사;사=sa
짜;짜=jja|차;차=cha|자;자=ja
꼬;꼬=kko|꿀;꿀=kkul
떠;떠=tteo|뻐;뻐=ppeo|쩌;쩌=jjeo
꿈;꿈=kkum|딸;딸=ttal|빵;빵=ppang
학교;학꾜=hakkyo|국밥;국빱=gukppap
먹다;먹따=meoktta|입고;입꼬=ipkko
썼어요;써써요=sseosseoyo|있었어;이써써=isseosseo
`);
add(8, "writing", "kka / ppa / jja;까 / 빠 / 짜", "hand");
add(9, "diphthong", `
ㅘ;wa|ㅝ;wo
ㅟ;wi|ㅚ;oe
ㅙ;wae|ㅞ;we
ㅢ;ui|ㅟ;wi
ㅘ;wa|ㅝ;wo|ㅟ;wi
와;와=wa|워;워=wo|위;위=wi
과;과=gwa|권;권=gwon|원;원=won
뒤;뒤=dwi|귀;귀=gwi
뭐;뭐=mwo|원;원=won
웨;웨=we|왜;왜=wae
`, "letter");
add(9, "writing", "wa / wo / wi;와 / 워 / 위", "hand");
add(10, "cluster", `
읽;익=ik|닭;닥=dak
삶;삼=sam|젊;점=jeom
앉;안=an|않;안=an
넓;널=neol|짧;짤=jjal
읊;읍=eup|값;갑=gap
넋;넉=neok|몫;목=mok
곬;골=gol|핥;할=hal
싫;실=sil|잃;일=il
ㄼ;ㄹ=l|ㄿ;ㅂ=p|ㄺ;ㄱ=k
ㄵ;ㄴ=n|ㅄ;ㅂ=p|ㄻ;ㅁ=m
`);
add(10, "writing", "gap（价格）/ dak（鸡）;값 / 닭", "hand");
add(11, "clusterLink", `
앉아;안자=anja|앉으니;안즈니=anjeuni
읽어;일거=ilgeo|읽으니;일그니=ilgeuni
닭이;달기=dalgi|닭을;달글=dalgeul
삶아;살마=salma|젊으니;절므니=jeolmeuni
넓어;널버=neolbeo|짧아;짤바=jjalba
핥아;할타=halta|훑어;훌터=hulteo
읊어;을퍼=eulpeo|읊으니;을프니=eulpeuni
넋이;넉씨=neokssi|몫을;목쓸=moksseul
곬이;골씨=golssi|곬을;골쓸=golsseul
값이;갑씨=gapssi|없어;업써=eopsseo|없어요;업써요=eopsseoyo
짧으면;짤브면=jjalbeumyeon|늙으면;늘그면=neulgeumyeon
`);
add(11, "drop", `
많아;마나=mana|않아요;아나요=anayo
싫어;시러=sireo|잃으면;이르면=ireumyeon
앓아;아라=ara|않으면;아느면=aneumyeon
`);
add(11, "writing", "ilgeo（읽다＋-어）/ anja（앉다＋-아）;읽어 / 앉아", "hand");

function part(prompt: string, sound: string, answer: string, rule: Rule, aliases: string[] = [], note?: string): Part {
  return { prompt, sound, answer, rule, aliases, note };
}

const read = part("읽히다", "일키다", "ilkida", "aspiration", ["ilkhida"], "읽 的 ㄺ 保留 ㄹ；ㄱ＋ㅎ → ㅋ，所以是 일＋키＋다。");
const wide = part("넓히면", "널피면", "neolpimyeon", "aspiration", ["neolphimyeon"], "넓 的 ㄼ 保留 ㄹ；ㅂ＋ㅎ → ㅍ，히 的元音 ㅣ 保留，所以是 널＋피＋면。");
const readLink = part("읽으니", "일그니", "ilgeuni", "clusterLink", [], "这里后缀以元音 으 开头，保留 ㄹ，ㄱ 连到下一音节读 그。");
const wideLink = part("넓으면", "널브면", "neolbeumyeon", "clusterLink", [], "这里词尾以元音 으 开头，保留 ㄹ，ㅂ 连到下一音节读 브。");
const widen = part("넓히다", "널피다", "neolpida", "aspiration", ["neolphida"], "ㄼ 的 ㄹ 保留，ㅂ＋ㅎ → ㅍ。");
const eat = part("먹히다", "머키다", "meokida", "aspiration", ["meokhida"], "ㄱ＋ㅎ → ㅋ，和 ㅣ 合成 키。");
const eatLink = part("먹어요", "머거요", "meogeoyo", "linking", [], "收音 ㄱ 连到 어，读 거。");
const dislike = part("싫네", "실레", "sille", "liquid", [], "ㅀ 遇到 ㄴ 时 ㅎ 脱落；ㄹ＋ㄴ → ㄹㄹ。");
const no = part("않네", "안네", "anne", "nasal", [], "ㄶ 中的 ㅎ 脱落，前后两个 ㄴ 都保留。");
const put = part("놓네", "논네", "nonne", "nasal", [], "单收音 ㅎ 在 ㄴ 前读 [ㄴ]，所以是 논＋네。");

function focus(id: string, parts: Part[], priority = false) {
  bank.push({ id, lesson: 12, parts, kind: "sound", priority });
}

focus("target-read", [read], true);
focus("target-wide", [wide], true);
focus("contrast-read", [readLink, read], true);
focus("contrast-wide", [wideLink, wide], true);
focus("contrast-eat", [eatLink, eat], true);
focus("contrast-nasal", [no, dislike, put]);
focus("contrast-wide-two", [part("넓어", "널버", "neolbeo", "clusterLink"), widen, wide], true);
focus("contrast-read-two", [part("읽어", "일거", "ilgeo", "clusterLink"), part("읽고", "일꼬", "ilkko", "tense", [], "用言词干的 ㄺ 在 -고 前保留 ㄹ，后一音节的 ㄱ 读 ㄲ。"), read], true);
focus("capstone-core", [read, wide], true);
add(12, "aspiration", `
밝히다;발키다=balkida,balkhida|밝히면;발키면=balkimyeon,balkhimyeon
먹히면;머키면=meokimyeon,meokhimyeon|막히다;마키다=makida,makhida
넓히고;널피고=neolpigo,neolphigo|좁히다;조피다=jopida,jophida
좁히면;조피면=jopimyeon,jophimyeon|입히다;이피다=ipida,iphida
읽히면;일키면=ilkimyeon,ilkhimyeon|굳히다;구치다=guchida;ㄷ 遇到 -히-，结果为 [치]，见第 17 项。
좋고;조코=joko,jokho|싫고;실코=silko,silkho
놓고;노코=noko,nokho|놓다;노타=nota,notha
않고;안코=anko,ankho|많고;만코=manko,mankho
좋다;조타=jota,jotha|많다;만타=manta,mantha
앉히다;안치다=anchida|꽂히다;꼬치다=kkochida
`);
add(12, "nasal", `
넣네;넌네=neonne|놓니;논니=nonni
넣니;넌니=neonni|많니;만니=manni
좋니;존니=jonni|않니;안니=anni
먹는;멍는=meongneun|국물;궁물=gungmul
밥물;밤물=bammul|잡는;잠는=jamneun
닫는;단는=danneun|옷맵시;온맵씨=onmaepssi;ㅅ 类收音在 ㅁ 前鼻音化为 ㄴ，맵시 的 ㅅ 读紧音。
`);
add(12, "liquid", `
싫니;실리=silli|잃니;일리=illi
앓는;알른=alleun|잃는;일른=illeun
신라;실라=silla|설날;설랄=seollal
난로;날로=nallo|칼날;칼랄=kallal
`);
add(12, "hiss", `
놓소;노쏘=nosso|넣소;너쏘=neosso
좋소;조쏘=josso|많소;만쏘=mansso
싫소;실쏘=silsso|닿소;다쏘=dasso
`);
add(12, "drop", `
놓아;노아=noa|넣어요;너어요=neoeoyo
좋아;조아=joa|많아;마나=mana
싫으면;시르면=sireumyeon|잃으면;이르면=ireumyeon
`);
add(12, "tense", `
닫고;닫꼬=datkko|밥도;밥또=baptto
국밥;국빱=gukppap|밖도;박또=baktto
`);
add(12, "palatal", `
같이;가치=gachi|굳이;구지=guji
밭이;바치=bachi|해돋이;해도지=haedoji
`);
add(12, "linking", `
닦아요;다까요=dakkayo|국이;구기=gugi
막아요;마가요=magayo|먹으면;머그면=meogeumyeon
`);
focus("switch-one", [part("늙으면", "늘그면", "neulgeumyeon", "clusterLink"), part("밝히다", "발키다", "balkida", "aspiration", ["balkhida"]), wide], true);
focus("switch-two", [part("막아요", "마가요", "magayo", "linking"), part("막히다", "마키다", "makida", "aspiration", ["makhida"]), part("먹는", "멍는", "meongneun", "nasal")], true);
focus("switch-three", [part("않아요", "아나요", "anayo", "drop"), no, part("싫소", "실쏘", "silsso", "hiss")]);
focus("switch-four", [part("싫어", "시러", "sireo", "drop"), dislike, part("싫고", "실코", "silko", "aspiration", ["silkho"])]);
add(12, "writing", `
把 읽히다 的实际读音写成韩文;일키다
把 넓히면 的实际读音写成韩文;널피면
`, "hand");

export const questions = bank;
const index = new Map(bank.map((question) => [question.id, question]));

export function getQuestion(id: string): Question | undefined {
  const [base, sub] = id.split("#");
  const question = index.get(base);
  const subIndex = sub === undefined ? -1 : Number(sub);
  if (!question || (sub !== undefined && (!Number.isInteger(subIndex) || subIndex < 0 || !question.parts[subIndex] || question.kind === "hand"))) return undefined;
  return sub === undefined ? question : { ...question, id, parts: [question.parts[subIndex]] };
}
