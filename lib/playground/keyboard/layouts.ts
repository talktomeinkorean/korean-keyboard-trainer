/**
 * 화면 자판 배열 데이터.
 * - 데스크톱(화면 폭 600px 초과): 실제 PC 키보드 배열 (숫자 줄 포함)
 * - 모바일(600px 이하): 한글 자판 + 123(숫자·기호) 자판
 * w는 키 너비 비율(flex-grow). 1이 일반 키 한 칸.
 */
import { isJamo, SHIFTED } from "../hangul/compose";

export type KeyAction = "back" | "enter" | "shift" | "space" | "lang" | "layer";

export type KeyDef =
  /** 자모 키. lat은 같은 자리의 영문 (실제 키보드 KeyQ → Q) */
  | { k: "jamo"; j: string; lat: string; w?: number }
  /** 문자 키. s는 Shift를 눌렀을 때 나오는 문자 */
  | { k: "char"; c: string; s?: string; w?: number }
  /** 기능 키 */
  | { k: "fn"; t: KeyAction; label: string; w: number }
  /** 모양만 있는 키 (눌러도 아무 일 없음, 흐리게 표시) */
  | { k: "dead"; label: string; w: number }
  /** 빈 칸 (줄 맞춤용) */
  | { k: "gap"; w: number };

export type Row = KeyDef[];

export const MOBILE_BREAKPOINT_PX = 600;

const J = (j: string, lat: string): KeyDef => ({ k: "jamo", j, lat });
const C = (c: string, s?: string, w?: number): KeyDef => ({ k: "char", c, s, w });
const F = (t: KeyAction, label: string, w = 1): KeyDef => ({ k: "fn", t, label, w });
const DEAD = (label: string, w: number): KeyDef => ({ k: "dead", label, w });
const GAP = (w: number): KeyDef => ({ k: "gap", w });

/** 한/A 키 자리: 한글입력기·연습 화면 모두 한/A 키. (lang 키를 쓰지 않는 화면이면 DEAD("Caps Lock")로 바꿔 그린다) */
export const DESKTOP: Row[] = [
  [C("`", "~"), C("1", "!"), C("2", "@"), C("3", "#"), C("4", "$"), C("5", "%"), C("6", "^"), C("7", "&"), C("8", "*"),
    C("9", "("), C("0", ")"), C("-", "_"), C("=", "+"), F("back", "⌫", 2)],
  [DEAD("Tab", 1.5), J("ㅂ", "Q"), J("ㅈ", "W"), J("ㄷ", "E"), J("ㄱ", "R"), J("ㅅ", "T"), J("ㅛ", "Y"), J("ㅕ", "U"),
    J("ㅑ", "I"), J("ㅐ", "O"), J("ㅔ", "P"), C("[", "{"), C("]", "}"), C("\\", "|", 1.5)],
  [F("lang", "한/A", 1.8), J("ㅁ", "A"), J("ㄴ", "S"), J("ㅇ", "D"), J("ㄹ", "F"), J("ㅎ", "G"), J("ㅗ", "H"), J("ㅓ", "J"),
    J("ㅏ", "K"), J("ㅣ", "L"), C(";", ":"), C("'", '"'), F("enter", "Enter", 2.2)],
  [F("shift", "⇧ Shift", 2.4), J("ㅋ", "Z"), J("ㅌ", "X"), J("ㅊ", "C"), J("ㅍ", "V"), J("ㅠ", "B"), J("ㅜ", "N"),
    J("ㅡ", "M"), C(",", "<"), C(".", ">"), C("/", "?"), F("shift", "⇧ Shift", 2.6)],
  [GAP(3.5), F("space", "Space", 8), GAP(3.5)],
];

export const MOBILE = {
  /** 한글 자판. 모바일에서는 Shift + , . 이 ? ! 로 바뀐다 */
  ko: [
    [J("ㅂ", "Q"), J("ㅈ", "W"), J("ㄷ", "E"), J("ㄱ", "R"), J("ㅅ", "T"), J("ㅛ", "Y"), J("ㅕ", "U"), J("ㅑ", "I"), J("ㅐ", "O"), J("ㅔ", "P")],
    [GAP(0.5), J("ㅁ", "A"), J("ㄴ", "S"), J("ㅇ", "D"), J("ㄹ", "F"), J("ㅎ", "G"), J("ㅗ", "H"), J("ㅓ", "J"), J("ㅏ", "K"), J("ㅣ", "L"), GAP(0.5)],
    [F("shift", "⇧", 1.5), J("ㅋ", "Z"), J("ㅌ", "X"), J("ㅊ", "C"), J("ㅍ", "V"), J("ㅠ", "B"), J("ㅜ", "N"), J("ㅡ", "M"), F("back", "⌫", 1.5)],
    [F("layer", "123", 1.3), F("lang", "한/A", 1.3), C(",", "?"), F("space", "Space", 4), C(".", "!"), F("enter", "↵", 1.5)],
  ] as Row[],
  /** 숫자·기호 자판 (123 키로 전환, 한글 키로 복귀) */
  num: [
    [C("1"), C("2"), C("3"), C("4"), C("5"), C("6"), C("7"), C("8"), C("9"), C("0")],
    [C("-"), C("/"), C(":"), C(";"), C("("), C(")"), C('"'), C("'"), C("~"), C("+")],
    [C("!"), C("?"), C("@"), C("#"), C("%"), C("&"), C("*"), C("="), F("back", "⌫", 1.5)],
    [F("layer", "한글", 1.5), C(","), F("space", "Space", 5), C("."), F("enter", "↵", 1.5)],
  ] as Row[],
};

/** 실제 키보드 e.code → 두벌식 자모 */
export const CODE_TO_JAMO: Readonly<Record<string, string>> = {
  KeyQ: "ㅂ", KeyW: "ㅈ", KeyE: "ㄷ", KeyR: "ㄱ", KeyT: "ㅅ", KeyY: "ㅛ", KeyU: "ㅕ", KeyI: "ㅑ", KeyO: "ㅐ", KeyP: "ㅔ",
  KeyA: "ㅁ", KeyS: "ㄴ", KeyD: "ㅇ", KeyF: "ㄹ", KeyG: "ㅎ", KeyH: "ㅗ", KeyJ: "ㅓ", KeyK: "ㅏ", KeyL: "ㅣ",
  KeyZ: "ㅋ", KeyX: "ㅌ", KeyC: "ㅊ", KeyV: "ㅍ", KeyB: "ㅠ", KeyN: "ㅜ", KeyM: "ㅡ",
};

export type Layout = "desktop" | "mobile";
export type Layer = "ko" | "num";

export function rowsFor(layout: Layout, layer: Layer = "ko"): Row[] {
  return layout === "desktop" ? DESKTOP : MOBILE[layer];
}

export interface KeyMatch {
  key: KeyDef;
  /** 이 글자를 치려면 Shift가 필요한지 */
  shift: boolean;
}

/** 한 배열 안에서 글자(자모, 문자, 영문)를 칠 수 있는 키를 찾는다 */
export function findKey(rows: Row[], token: string): KeyMatch | null {
  for (const row of rows) {
    for (const d of row) {
      if (d.k === "jamo") {
        if (d.j === token) return { key: d, shift: false };
        if (SHIFTED[d.j] === token) return { key: d, shift: true };
        if (d.lat.toLowerCase() === token) return { key: d, shift: false };
        if (d.lat === token) return { key: d, shift: true };
      } else if (d.k === "char") {
        if (d.c === token) return { key: d, shift: false };
        if (d.s === token) return { key: d, shift: true };
      }
    }
  }
  return null;
}

/** Key Guide가 다음에 강조할 대상 */
export type Guide =
  | { type: "key"; key: KeyDef; shift: boolean }
  | { type: "space" } | { type: "back" } | { type: "enter" }
  /** 모바일에서 다른 배열(123/한글)로 바꿔야 칠 수 있음 → 123 또는 한글 키 강조 */
  | { type: "layer" }
  /** 한/영 전환이 필요함 → 한/A 키 강조 */
  | { type: "lang" };

/**
 * 연습 화면 Key Guide.
 * @param next 다음에 쳐야 할 글자. "BACK"이면 틀린 글자를 지워야 하는 상태
 * @param englishMode 지금 한/A가 영문 상태인지
 */
export function guideFor(next: string, layout: Layout, layer: Layer, englishMode: boolean): Guide | null {
  if (next === "BACK") return { type: "back" };
  if (next === " ") return { type: "space" };
  const isLatin = /^[A-Za-z]$/.test(next);
  if ((isLatin && !englishMode) || (isJamo(next) && englishMode)) return { type: "lang" };
  const here = findKey(rowsFor(layout, layer), next);
  if (here) return { type: "key", key: here.key, shift: here.shift };
  if (layout === "mobile" && findKey(MOBILE[layer === "ko" ? "num" : "ko"], next)) return { type: "layer" };
  return null;
}

/** 이 글자를 화면 자판 어딘가에서 칠 수 있는지 (없으면 연습에서 자동으로 채운다. 예: 이모지) */
export function canType(token: string): boolean {
  if (token === " ") return true;
  return !!(findKey(DESKTOP, token) || findKey(MOBILE.ko, token) || findKey(MOBILE.num, token));
}
