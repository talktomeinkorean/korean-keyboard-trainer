import { describe, expect, it } from "vitest";
import { canType, CODE_TO_JAMO, DESKTOP, findKey, guideFor, MOBILE } from "./layouts";

describe("layouts", () => {
  it("데스크톱 자모 키는 26개, 실제 키보드 코드와 같은 자리", () => {
    const jamo = DESKTOP.flat().filter((d) => d.k === "jamo");
    expect(jamo).toHaveLength(26);
    for (const d of jamo) if (d.k === "jamo") expect(CODE_TO_JAMO["Key" + d.lat]).toBe(d.j);
  });
  it("Shift 자모, 영문, 기호 찾기", () => {
    expect(findKey(DESKTOP, "ㅃ")).toMatchObject({ shift: true, key: { j: "ㅂ" } });
    expect(findKey(DESKTOP, "q")).toMatchObject({ shift: false, key: { j: "ㅂ" } });
    expect(findKey(DESKTOP, "Q")).toMatchObject({ shift: true });
    expect(findKey(DESKTOP, "?")).toMatchObject({ shift: true, key: { c: "/" } });
    expect(findKey(MOBILE.ko, "?")).toMatchObject({ shift: true, key: { c: "," } });
  });
  it("canType: 자판 어딘가에 있으면 true, 이모지는 false", () => {
    for (const t of ["ㄱ", "ㄲ", "a", "Z", "3", "!", "?", "$", " "]) expect(canType(t)).toBe(true);
    expect(canType("😀")).toBe(false);
    expect(canType("é")).toBe(false);
  });
});

describe("guideFor", () => {
  it("기본 키", () => {
    expect(guideFor("ㅎ", "desktop", "ko", false)).toMatchObject({ type: "key", shift: false });
    expect(guideFor("BACK", "desktop", "ko", false)).toEqual({ type: "back" });
    expect(guideFor(" ", "mobile", "ko", false)).toEqual({ type: "space" });
  });
  it("영문이 나오면 한/A, 영문 모드에서 한글이 나오면 한/A", () => {
    expect(guideFor("k", "desktop", "ko", false)).toEqual({ type: "lang" });
    expect(guideFor("ㅎ", "mobile", "ko", true)).toEqual({ type: "lang" });
    expect(guideFor("k", "desktop", "ko", true)).toMatchObject({ type: "key" });
  });
  it("모바일 한글 자판에서 숫자 → 123 키", () => {
    expect(guideFor("3", "mobile", "ko", false)).toEqual({ type: "layer" });
    expect(guideFor("3", "mobile", "num", false)).toMatchObject({ type: "key" });
    expect(guideFor("3", "desktop", "ko", false)).toMatchObject({ type: "key" });
  });
});
