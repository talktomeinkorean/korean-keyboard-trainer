import { describe, expect, it } from "vitest";
import { composeString, composeTokens, decompose, isJamo, strokes } from "./compose";

const k = (s: string) => [...s];

describe("composeString", () => {
  it("기본 조합", () => {
    expect(composeString(k("ㅎㅏㄴㄱㅡㄹ"))).toBe("한글");
    expect(composeString(k("ㅇㅏㄴㄴㅕㅇㅎㅏㅅㅔㅇㅛ"))).toBe("안녕하세요");
  });
  it("받침이 다음 음절로 넘어감", () => {
    expect(composeString(k("ㄱㅏㄹㅏ"))).toBe("가라");
    expect(composeString(k("ㄷㅏㄹㄱㅏ"))).toBe("달가");
  });
  it("겹모음, 겹받침", () => {
    expect(composeString(k("ㅂㅏㄴㄱㅏㅇㅜㅓㅇㅛ"))).toBe("반가워요");
    expect(composeString(k("ㅇㅢㅅㅏ"))).toBe("의사");
    expect(composeString(k("ㄷㅏㄹㄱ"))).toBe("닭");
    expect(composeString(k("ㅇㅓㅂㅅㄷㅏ"))).toBe("없다");
  });
  it("쌍자음은 받침이 아니라 새 음절 초성 (ㄸ ㅃ ㅉ)", () => {
    expect(composeString(k("ㄴㅏㄸㅏ"))).toBe("나따");
    expect(composeString(k("ㅇㅣㅆㅇㅓ"))).toBe("있어");
  });
  it("미완성 자모는 그대로", () => {
    expect(composeString(k("ㅎ"))).toBe("ㅎ");
    expect(composeString(k("ㅏ"))).toBe("ㅏ");
    expect(composeString(k("ㅎㅎ"))).toBe("ㅎㅎ");
  });
});

describe("composeTokens", () => {
  it("자모 묶음 사이의 일반 문자는 그대로", () => {
    expect(composeTokens(["ㄴ", "ㅏ", " ", "3", "ㅅ", "ㅏ", "ㄹ", "!"])).toBe("나 3살!");
  });
});

describe("strokes", () => {
  it("자모 단위 키 입력", () => {
    expect(strokes("한")).toEqual(["ㅎ", "ㅏ", "ㄴ"]);
    expect(strokes("왔")).toEqual(["ㅇ", "ㅗ", "ㅏ", "ㅆ"]);
    expect(strokes("닭")).toEqual(["ㄷ", "ㅏ", "ㄹ", "ㄱ"]);
    expect(strokes("ㅘ")).toEqual(["ㅗ", "ㅏ"]);
    expect(strokes("a")).toEqual(["a"]);
    expect(strokes(" ")).toEqual([" "]);
  });
  it("strokes를 다시 조합하면 원래 글자", () => {
    for (const w of ["안녕하세요", "괜찮아요", "읽었어요", "뷁", "의외"]) {
      expect(composeString([...w].flatMap(strokes))).toBe(w);
    }
  });
});

describe("helpers", () => {
  it("isJamo", () => {
    expect(isJamo("ㄱ")).toBe(true);
    expect(isJamo("ㅘ")).toBe(true);
    expect(isJamo("가")).toBe(false);
    expect(isJamo("a")).toBe(false);
  });
  it("decompose", () => {
    expect(decompose("닭")).toEqual({ cho: "ㄷ", jung: "ㅏ", jong: "ㄺ" });
    expect(decompose("a")).toBeNull();
  });
});
