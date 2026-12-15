import { describe, expect, it } from "vitest";
import { canType } from "../keyboard/layouts";
import { PracticeSession, splitLines } from "./session";

function clock(start = 1000) {
  let t = start;
  return { now: () => t, tick: (ms: number) => { t += ms; } };
}
const type = (s: PracticeSession, keys: string) => [...keys].forEach((k) => s.press(k));

describe("splitLines", () => {
  it("문장 단위로 나누고 40자 넘으면 공백에서 자른다", () => {
    expect(splitLines("안녕하세요. 반가워요!\n잘 지내요?")).toEqual(["안녕하세요.", "반가워요!", "잘 지내요?"]);
    const long = "가나다라마바사 ".repeat(8).trim();
    const lines = splitLines(long);
    expect(lines.every((l) => [...l].length <= 40)).toBe(true);
    expect(lines.join(" ")).toBe(long);
  });
});

describe("PracticeSession", () => {
  it("순 타수, 정확도: 틀리고 고친 키는 한 번만 센다", () => {
    const c = clock();
    const s = new PracticeSession("안녕", { canType, now: c.now });
    type(s, "ㅇㅏㄴㄴㅕ");
    s.press("ㅁ");            // 틀림
    expect(s.next).toBe("BACK");
    s.backspace();
    c.tick(10_000);
    s.press("ㅇ");
    expect(s.lineDone).toBe(true);
    const st = s.stats();
    expect(st.keysPressed).toBe(7);
    expect(st.errors).toBe(1);
    expect(st.correctKeys).toBe(6);
    expect(st.accuracy).toBe(86);
    expect(st.seconds).toBe(10);
    expect(st.keysPerMinute).toBe(36);
  });

  it("줄을 다 친 뒤 기다린 시간은 빠진다", () => {
    const c = clock();
    const s = new PracticeSession("나. 다.", { canType, now: c.now });
    s.press("ㄴ"); c.tick(1000); s.press("ㅏ"); c.tick(1000); s.press(".");
    expect(s.lineDone).toBe(true);
    c.tick(60_000);            // 다음 줄로 안 넘어가고 기다림
    expect(s.elapsedSeconds()).toBe(2);
    s.nextLine();
    s.press("ㄷ"); c.tick(1000); s.press("ㅏ"); c.tick(1000); s.press(".");
    c.tick(60_000);            // 결과 보기 전에 기다림
    s.nextLine();
    expect(s.finished).toBe(true);
    expect(s.elapsedSeconds()).toBe(4);
    expect(s.stats().correctKeys).toBe(6);
  });

  it("줄을 다 친 뒤 Space는 다음 줄로 넘어간다", () => {
    const s = new PracticeSession("가. 나.", { canType });
    type(s, "ㄱㅏ.");
    s.press(" ");
    expect(s.lineIndex).toBe(1);
  });

  it("자판에 없는 글자(이모지)는 자동으로 채우고 타수에 세지 않는다", () => {
    const s = new PracticeSession("좋아😀", { canType });
    type(s, "ㅈㅗㅎㅇㅏ");
    expect(s.lineDone).toBe(true);
    expect(s.stats().correctKeys).toBe(5);
  });

  it("숫자, 기호, 영문도 칠 수 있다", () => {
    const s = new PracticeSession("K-pop 3", { canType });
    type(s, "K-pop 3");
    expect(s.lineDone).toBe(true);
    expect(s.stats().errors).toBe(0);
  });
});
