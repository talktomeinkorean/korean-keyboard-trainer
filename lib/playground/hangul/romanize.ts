/**
 * 국어의 로마자 표기법(Revised Romanization) + 자주 쓰는 발음 변화.
 * 연음, 격음화, 비음화, 유음화, 구개음화를 반영한다. 숫자는 한국어로 읽은 뒤 로마자로 바꾼다.
 * 프로토타입(한글 놀이터)과 같은 결과를 내도록 옮긴 코드.
 */
import { CHO, JONG, JUNG } from "./compose";

const RI: Record<string, string> = {
  "ㄱ": "g", "ㄲ": "kk", "ㄴ": "n", "ㄷ": "d", "ㄸ": "tt", "ㄹ": "r", "ㅁ": "m", "ㅂ": "b", "ㅃ": "pp", "ㅅ": "s",
  "ㅆ": "ss", "ㅇ": "", "ㅈ": "j", "ㅉ": "jj", "ㅊ": "ch", "ㅋ": "k", "ㅌ": "t", "ㅍ": "p", "ㅎ": "h",
};
const RV: Record<string, string> = {
  "ㅏ": "a", "ㅐ": "ae", "ㅑ": "ya", "ㅒ": "yae", "ㅓ": "eo", "ㅔ": "e", "ㅕ": "yeo", "ㅖ": "ye", "ㅗ": "o",
  "ㅘ": "wa", "ㅙ": "wae", "ㅚ": "oe", "ㅛ": "yo", "ㅜ": "u", "ㅝ": "wo", "ㅞ": "we", "ㅟ": "wi", "ㅠ": "yu",
  "ㅡ": "eu", "ㅢ": "ui", "ㅣ": "i",
};
/** 받침 소리 (대표음) */
const FIN: Record<string, string> = {
  "": "", "ㄱ": "k", "ㄲ": "k", "ㅋ": "k", "ㄳ": "k", "ㄺ": "k", "ㄴ": "n", "ㄵ": "n", "ㄶ": "n", "ㄷ": "t",
  "ㅅ": "t", "ㅆ": "t", "ㅈ": "t", "ㅊ": "t", "ㅌ": "t", "ㅎ": "t", "ㄹ": "l", "ㄼ": "l", "ㄽ": "l", "ㄾ": "l",
  "ㅀ": "l", "ㅁ": "m", "ㄻ": "m", "ㅂ": "p", "ㅍ": "p", "ㅄ": "p", "ㄿ": "p", "ㅇ": "ng",
};
/** 겹받침이 연음될 때: [남는 받침, 넘어가는 초성] */
const MOVE: Record<string, [string, string]> = {
  "ㄳ": ["ㄱ", "ㅅ"], "ㄵ": ["ㄴ", "ㅈ"], "ㄶ": ["ㄴ", "ㅎ"], "ㄺ": ["ㄹ", "ㄱ"], "ㄻ": ["ㄹ", "ㅁ"], "ㄼ": ["ㄹ", "ㅂ"],
  "ㄽ": ["ㄹ", "ㅅ"], "ㄾ": ["ㄹ", "ㅌ"], "ㄿ": ["ㄹ", "ㅍ"], "ㅀ": ["ㄹ", "ㅎ"], "ㅄ": ["ㅂ", "ㅅ"],
};

interface Syl {
  c: string; v: string; f: string;
  /** 비음화된 받침 소리 */
  nas?: string;
  /** 유음화(ㄹㄹ) */
  ll?: boolean;
}
type Part = Syl | { raw: string };
const isSyl = (p: Part): p is Syl => !("raw" in p);

/** 한글 단어 하나(공백 없는 한글 덩어리)를 로마자로 */
export function romanizeWord(w: string): string {
  const sy: Part[] = [...w].map((ch) => {
    const n = ch.charCodeAt(0) - 0xac00;
    return n >= 0 && n < 11172
      ? { c: CHO[Math.floor(n / 588)], v: JUNG[Math.floor((n % 588) / 28)], f: JONG[n % 28] }
      : { raw: ch };
  });
  for (let i = 0; i < sy.length - 1; i++) {
    const a = sy[i], b = sy[i + 1];
    if (!isSyl(a) || !isSyl(b)) continue;
    // 연음 (+ 구개음화)
    if (b.c === "ㅇ" && a.f && a.f !== "ㅇ") {
      if (a.f === "ㅎ") { a.f = ""; }
      else if (a.f === "ㅀ" || a.f === "ㄶ") { a.f = a.f === "ㅀ" ? "ㄹ" : "ㄴ"; b.c = a.f === "ㄹ" ? "ㄹ" : "ㄴ"; a.f = ""; }
      else if (MOVE[a.f]) { const [k, m] = MOVE[a.f]; a.f = k; b.c = m; }
      else { b.c = a.f; a.f = ""; }
      if (b.v === "ㅣ" && (b.c === "ㄷ" || b.c === "ㅌ")) b.c = b.c === "ㄷ" ? "ㅈ" : "ㅊ";
      continue;
    }
    // 격음화: 받침 + ㅎ
    if (b.c === "ㅎ" && ["k", "t", "p"].includes(FIN[a.f]) && a.f !== "ㅎ") {
      const sound = FIN[a.f];
      b.c = ({ k: "ㅋ", t: a.f === "ㅈ" || a.f === "ㅊ" ? "ㅊ" : "ㅌ", p: "ㅍ" } as Record<string, string>)[sound];
      a.f = ""; continue;
    }
    // 격음화: ㅎ + ㄱ ㄷ ㅈ
    if (a.f === "ㅎ" && ["ㄱ", "ㄷ", "ㅈ"].includes(b.c)) {
      b.c = ({ "ㄱ": "ㅋ", "ㄷ": "ㅌ", "ㅈ": "ㅊ" } as Record<string, string>)[b.c]; a.f = ""; continue;
    }
    if (a.f === "ㅎ" && b.c === "ㄴ") { a.f = "ㄴ"; }
    // 유음화
    if (b.c === "ㄹ" && (a.f === "ㄴ" || a.f === "ㄹ")) { a.f = "ㄹ"; b.c = "ㄹ"; a.ll = true; continue; }
    if (a.f === "ㄹ" && b.c === "ㄴ") { b.c = "ㄹ"; a.ll = true; continue; }
    // ㄹ의 비음화
    if (b.c === "ㄹ" && a.f && a.f !== "ㅇ" && a.f !== "ㅁ" && FIN[a.f] !== "l") { b.c = "ㄴ"; }
    if (b.c === "ㄹ" && (a.f === "ㅇ" || a.f === "ㅁ")) { b.c = "ㄴ"; }
    // 비음화
    if (["ㄴ", "ㅁ"].includes(b.c)) {
      const s2 = FIN[a.f];
      if (s2 === "k") a.nas = "ng"; else if (s2 === "t") a.nas = "n"; else if (s2 === "p") a.nas = "m";
    }
  }
  let out = "";
  sy.forEach((x, i) => {
    if (!isSyl(x)) { out += x.raw; return; }
    const prev = i > 0 ? sy[i - 1] : null;
    const prevLL = !!(prev && isSyl(prev) && prev.ll);
    let init = RI[x.c];
    if (x.c === "ㄹ" && !prevLL && i === 0) init = "r";
    if (x.c === "ㄹ" && prevLL) init = "l";
    out += init + RV[x.v] + (x.nas || (x.ll ? "l" : FIN[x.f]));
  });
  return out;
}

/* ---------- 숫자 읽기 ---------- */
const SINO = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
const NAT1 = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"];
const NAT10 = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
const ADNOMINAL: Record<string, string> = { "하나": "한", "둘": "두", "셋": "세", "넷": "네" };
/** 이 말이 숫자 바로 뒤에 오면 1~99는 고유어로 읽는다 */
export const NATIVE_COUNTERS = [
  "번째", "시간", "마리", "사람", "그릇", "송이", "켤레", "군데", "가지", "자루", "조각", "모금",
  "개", "명", "살", "시", "잔", "병", "권", "장", "대", "달", "곡", "벌", "채", "통", "줄",
];
const digitByDigit = (s: string) => [...s].map((d) => (d === "0" ? "공" : SINO[+d])).join("");

/** 한자어 수 읽기: 1500 → 천오백, 10000 → 만 */
export function sinoNumber(str: string): string {
  str = str.replace(/^0+(?=\d)/, "");
  if (/^0+$/.test(str)) return "영";
  if (str.length > 16) return digitByDigit(str);
  const units = ["", "만", "억", "조"], small = ["", "십", "백", "천"];
  let out = "", gi = 0;
  for (let end = str.length; end > 0; end -= 4, gi++) {
    const g = str.slice(Math.max(0, end - 4), end).padStart(4, "0");
    let w = "";
    for (let i = 0; i < 4; i++) {
      const d = +g[i], pos = 3 - i;
      if (!d) continue;
      w += (d === 1 && pos > 0 ? "" : SINO[d]) + small[pos];
    }
    if (w) {
      if (w === "일" && gi === 1 && end - 4 <= 0) w = ""; // 일만 → 만
      out = w + units[gi] + out;
    }
  }
  return out;
}

/** 고유어 수 읽기 (1~99). adnominal이면 셀 때 쓰는 형태: 한, 두, 세, 네, 스무 */
export function nativeNumber(n: number, adnominal: boolean): string {
  const t = Math.floor(n / 10), o = n % 10;
  let one = NAT1[o];
  if (adnominal && ADNOMINAL[one]) one = ADNOMINAL[one];
  let ten = NAT10[t];
  if (adnominal && n === 20) ten = "스무";
  return ten + one;
}

/**
 * 글 속 숫자를 한국어 읽기로 바꾼다 (로마자 변환 전에만 쓰고, 화면 글은 바꾸지 않는다).
 * - 1~99 + 고유어 단위(개, 명, 살, 시 …) → 고유어 (3개 → 세개). 단, 13시 이상은 한자어
 * - 6월, 10월 → 유월, 시월
 * - 0으로 시작하는 숫자, 하이픈으로 이어진 번호(전화번호) → 한 자리씩 (010 → 공일공)
 * - 소수 → 삼점오
 * - 그 밖에는 한자어
 */
export function readNumbers(text: string): string {
  text = text.replace(/\d+(?:-\d+)+/g, (m) => m.split("-").map(digitByDigit).join(" "));
  return text.replace(/(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(\s?)([가-힣]*)/g, (_m, int: string, dec: string | undefined, sp: string, after: string) => {
    const raw = int.replace(/,/g, ""), n = +raw;
    let word: string;
    if (dec !== undefined) word = sinoNumber(raw) + "점" + [...dec].map((d) => (d === "0" ? "영" : SINO[+d])).join("");
    else if (raw.length > 1 && raw[0] === "0") word = digitByDigit(raw);
    else if (
      n >= 1 && n <= 99 && after
      && NATIVE_COUNTERS.some((c) => after.startsWith(c))
      && !(after.startsWith("시") && !after.startsWith("시간") && n > 12)
    ) word = nativeNumber(n, true);
    else if (after.startsWith("월") && (n === 6 || n === 10)) word = n === 6 ? "유" : "시";
    else word = sinoNumber(raw);
    return word + sp + after;
  });
}

/** 글 전체를 로마자로. 한글이 아닌 부분(영어, 기호)은 그대로 둔다. */
export function romanize(text: string): string {
  text = readNumbers(text);
  return text
    .split(/(\s+)/)
    .map((t) => (/\s/.test(t) ? " " : t.split(/([^가-힣]+)/).map((p) => (/[가-힣]/.test(p) ? romanizeWord(p) : p)).join("")))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}
