/**
 * 두벌식 자모 입력을 한글 음절로 조합한다.
 * 프로토타입(한글 놀이터) 동작과 동일: 한 번에 입력된 자모 묶음(run)을 처음부터 다시 조합한다.
 */

export const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
export const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
export const JONG = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ",
  "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

/** 겹모음: 두 번 입력해서 만든다 (ㅗ+ㅏ → ㅘ) */
const VOWEL_PAIRS: Record<string, string> = {
  "ㅗㅏ": "ㅘ", "ㅗㅐ": "ㅙ", "ㅗㅣ": "ㅚ", "ㅜㅓ": "ㅝ", "ㅜㅔ": "ㅞ", "ㅜㅣ": "ㅟ", "ㅡㅣ": "ㅢ",
};
/** 겹받침: 두 번 입력해서 만든다 (ㄹ+ㄱ → ㄺ) */
const FINAL_PAIRS: Record<string, string> = {
  "ㄱㅅ": "ㄳ", "ㄴㅈ": "ㄵ", "ㄴㅎ": "ㄶ", "ㄹㄱ": "ㄺ", "ㄹㅁ": "ㄻ", "ㄹㅂ": "ㄼ",
  "ㄹㅅ": "ㄽ", "ㄹㅌ": "ㄾ", "ㄹㅍ": "ㄿ", "ㄹㅎ": "ㅀ", "ㅂㅅ": "ㅄ",
};
const FINAL_SPLIT: Record<string, [string, string]> = Object.fromEntries(
  Object.entries(FINAL_PAIRS).map(([pair, final]) => [final, [pair[0], pair[1]]]),
);
const VOWEL_SPLIT: Record<string, string> = Object.fromEntries(
  Object.entries(VOWEL_PAIRS).map(([pair, v]) => [v, pair]),
);

/** Shift를 누르면 바뀌는 자모 (ㅂ → ㅃ 등) */
export const SHIFTED: Readonly<Record<string, string>> = {
  "ㅂ": "ㅃ", "ㅈ": "ㅉ", "ㄷ": "ㄸ", "ㄱ": "ㄲ", "ㅅ": "ㅆ", "ㅐ": "ㅒ", "ㅔ": "ㅖ",
};

export interface Syllable {
  cho: string;
  jung: string;
  jong: string;
}

const isVowel = (j: string) => JUNG.includes(j);

/** 한 글자짜리 자모인지 (자음 또는 모음) */
export function isJamo(t: string | undefined | null): t is string {
  return !!t && t.length === 1 && (CHO.includes(t) || JUNG.includes(t));
}

/** 자모 배열을 음절 단위로 조합한다. */
export function compose(keys: readonly string[]): Syllable[] {
  const out: Syllable[] = [];
  let c: Syllable | null = null;
  const push = () => {
    if (c) out.push(c);
    c = null;
  };
  for (const k of keys) {
    if (isVowel(k)) {
      if (!c) { c = { cho: "", jung: k, jong: "" }; continue; }
      const cur: Syllable = c;
      if (cur.cho && !cur.jung) { cur.jung = k; continue; }
      if (cur.jung && !cur.jong) {
        const v = VOWEL_PAIRS[cur.jung + k];
        if (v) { cur.jung = v; continue; }
        push(); c = { cho: "", jung: k, jong: "" }; continue;
      }
      if (cur.jong) {
        // 받침이 다음 음절 초성으로 넘어간다 (갈 + ㅏ → 가라, 닭 + ㅏ → 달가)
        let keep = "";
        let move = cur.jong;
        const sp = FINAL_SPLIT[cur.jong];
        if (sp) { keep = sp[0]; move = sp[1]; }
        cur.jong = keep;
        push(); c = { cho: move, jung: k, jong: "" }; continue;
      }
    } else {
      const cur = c as Syllable | null;
      if (cur && cur.cho && cur.jung && !cur.jong) {
        if ((JONG as readonly string[]).includes(k)) { cur.jong = k; continue; }
      } else if (cur && cur.cho && cur.jung && cur.jong) {
        const pair = FINAL_PAIRS[cur.jong + k];
        if (pair) { cur.jong = pair; continue; }
      }
      push(); c = { cho: k, jung: "", jong: "" };
    }
  }
  push();
  return out;
}

/** 완성된 음절이면 한글 글자로, 아니면 남은 자모 그대로 */
export function toChar(s: Syllable): string {
  if (s.cho && s.jung) {
    const code = 0xac00
      + (CHO.indexOf(s.cho) * 21 + JUNG.indexOf(s.jung)) * 28
      + (JONG as readonly string[]).indexOf(s.jong);
    return String.fromCharCode(code);
  }
  return s.cho || s.jung;
}

/** 자모 배열 → 문자열 */
export function composeString(keys: readonly string[]): string {
  return compose(keys).map(toChar).join("");
}

/** 자모와 일반 문자가 섞인 입력 → 문자열. 자모는 연속된 묶음끼리만 조합한다. */
export function composeTokens(tokens: readonly string[]): string {
  let out = "";
  let run: string[] = [];
  const flush = () => { if (run.length) { out += composeString(run); run = []; } };
  for (const t of tokens) {
    if (isJamo(t)) run.push(t);
    else { flush(); out += t; }
  }
  flush();
  return out;
}

/** 음절 하나를 초성, 중성, 종성으로 나눈다. 한글 음절이 아니면 null */
export function decompose(ch: string): Syllable | null {
  const n = ch.charCodeAt(0) - 0xac00;
  if (n < 0 || n >= 11172) return null;
  return { cho: CHO[Math.floor(n / 588)], jung: JUNG[Math.floor((n % 588) / 28)], jong: JONG[n % 28] };
}

/**
 * 글자 하나를 치는 데 필요한 키 입력(자모) 목록. 타수 계산의 기준.
 * 겹모음, 겹받침은 두 타로 센다. ㄲ, ㅆ, ㅒ 등 Shift 자모는 한 타.
 * 예: '한' → [ㅎ, ㅏ, ㄴ], '왔' → [ㅇ, ㅗ, ㅏ, ㅆ], 'a' → ['a']
 */
export function strokes(ch: string): string[] {
  const s = decompose(ch);
  if (s) {
    const finals = s.jong ? [...(FINAL_SPLIT[s.jong]?.join("") ?? s.jong)] : [];
    return [s.cho, ...(VOWEL_SPLIT[s.jung] ?? s.jung)].concat(finals);
  }
  if (VOWEL_SPLIT[ch]) return [...VOWEL_SPLIT[ch]];
  return [ch];
}
