import { describe, expect, it } from "vitest";
import { nativeNumber, readNumbers, romanize, sinoNumber } from "./romanize";

describe("romanize", () => {
  it.each([
    ["안녕하세요", "annyeonghaseyo"],
    ["한국어", "hangugeo"],        // 연음
    ["좋아요", "joayo"],           // ㅎ 탈락
    ["축하해요", "chukahaeyo"],     // 격음화
    ["감사합니다", "gamsahamnida"], // 비음화
    ["신라", "silla"],             // 유음화
    ["같이", "gachi"],             // 구개음화
    ["읽어요", "ilgeoyo"],         // 겹받침 연음
    ["라면", "ramyeon"],           // 첫 ㄹ
  ])("%s → %s", (ko, rom) => {
    expect(romanize(ko)).toBe(rom);
  });
  it("한글이 아닌 부분은 그대로, 공백 정리", () => {
    expect(romanize("나는  K-pop 좋아!")).toBe("naneun K-pop joa!");
  });
});

describe("numbers", () => {
  it.each([
    ["사과 3개 주세요", "sagwa segae juseyo"],
    ["저는 25살이에요", "jeoneun seumuldaseotsarieyo"],
    ["2시 30분에 만나요", "dusi samsipbune mannayo"],
    ["6월 10일", "yuwol sibil"],
    ["20명", "seumumyeong"],
    ["1,500원이에요", "cheonobaegwonieyo"],
    ["3번 출구", "sambeon chulgu"],
    ["10000원", "manwon"],
    ["100명", "baengmyeong"],
    ["1시간", "hansigan"],
    ["010-1234-5678", "gongilgong irisamsa oyukchilpal"],
  ])("%s → %s", (ko, rom) => {
    expect(romanize(ko)).toBe(rom);
  });
  it("13시 이상은 한자어", () => {
    expect(readNumbers("14시")).toBe("십사시");
  });
  it("소수", () => {
    expect(readNumbers("3.5킬로")).toBe("삼점오킬로");
  });
  it("sinoNumber / nativeNumber", () => {
    expect(sinoNumber("2024")).toBe("이천이십사");
    expect(sinoNumber("0")).toBe("영");
    expect(sinoNumber("110000")).toBe("십일만");
    expect(nativeNumber(1, true)).toBe("한");
    expect(nativeNumber(1, false)).toBe("하나");
    expect(nativeNumber(20, true)).toBe("스무");
    expect(nativeNumber(24, true)).toBe("스물네");
  });
});
