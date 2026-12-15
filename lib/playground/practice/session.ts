/**
 * 내 글 연습(Your Own Text) 한 판의 상태와 기록 계산.
 * 화면(React)과 분리된 순수 로직. 시간은 now()를 주입받아 테스트할 수 있다.
 *
 * 규칙 요약
 * - 글을 문장 단위로 나누고, 40자가 넘으면 공백에서 줄을 나눈다.
 * - 한 줄은 자모 단위 키 입력 목록(target)으로 바뀐다. '한' → ㅎ ㅏ ㄴ
 * - 자판에 없는 글자(이모지 등)는 자동으로 채운다. 타수에는 세지 않는다.
 * - 분당 타수: 최종적으로 맞게 입력된 키만 센다(순 타수). 틀린 키, 지웠다 다시 친 키는 한 번만.
 * - 정확도: (누른 키 - 틀린 키) / 누른 키. 백스페이스, 줄 넘김 Enter는 누른 키에 넣지 않는다.
 * - 시간: 첫 키에서 시작. 한 줄을 다 맞게 친 순간 멈추고, 다음 줄로 넘어가면 다시 흐른다.
 *   마지막 줄을 다 친 순간이 종료 시점이다(결과 보기 Enter를 늦게 눌러도 기록은 같다).
 */
import { strokes } from "../hangul/compose";

export const MAX_LINE_CHARS = 40;

/** 글 → 연습 줄 목록 */
export function splitLines(text: string, max = MAX_LINE_CHARS): string[] {
  const out: string[] = [];
  text.replace(/\r/g, "").split(/\n+/).forEach((par) => {
    par.split(/(?<=[.!?。…])\s+/).forEach((sentence) => {
      let sent = sentence.replace(/\s+/g, " ").trim();
      if (!sent) return;
      while ([...sent].length > max) {
        const arr = [...sent];
        let cut = arr.slice(0, max).join("").lastIndexOf(" ");
        if (cut < 15) cut = max;
        out.push(arr.slice(0, cut).join("").trim());
        sent = arr.slice(cut).join("").trim();
      }
      if (sent) out.push(sent);
    });
  });
  return out;
}

export interface SessionOptions {
  /** 화면 자판으로 칠 수 있는 글자인지 (layouts.canType) */
  canType: (token: string) => boolean;
  now?: () => number;
}

export interface Stats {
  /** 순 타수 기준 분당 타수 */
  keysPerMinute: number;
  /** 0~100 */
  accuracy: number;
  seconds: number;
  /** 맞게 입력된 키 수 (순 타수) */
  correctKeys: number;
  /** 누른 키 수 (틀린 키 포함, 백스페이스 제외) */
  keysPressed: number;
  errors: number;
}

export class PracticeSession {
  readonly lines: string[];
  lineIndex = 0;
  target: string[] = [];
  typed: string[] = [];
  lineDone = false;
  finished = false;

  private keysPressed = 0;
  private errors = 0;
  private doneKeys = 0;
  private t0 = 0;
  private pausedAt = 0;
  private pausedTotal = 0;
  private readonly canType: (t: string) => boolean;
  private readonly now: () => number;

  constructor(text: string, opts: SessionOptions) {
    this.lines = splitLines(text.trim());
    this.canType = (t) => opts.canType(t);
    this.now = opts.now ?? (() => Date.now());
    if (this.lines.length) this.loadLine();
    else this.finished = true;
  }

  /** 다음에 쳐야 할 키. 틀린 글자가 남아 있으면 "BACK". 줄을 다 쳤으면 null */
  get next(): string | null {
    if (this.matchLength() < this.typed.length) return "BACK";
    return this.typed.length < this.target.length ? this.target[this.typed.length] : null;
  }

  /** 지금까지 맞게 친 길이 */
  matchLength(): number {
    let i = 0;
    while (i < this.typed.length && this.typed[i] === this.target[i]) i++;
    return i;
  }

  /** 키 하나 입력 (자모, 영문, 숫자, 기호, 공백) */
  press(token: string): void {
    if (this.finished) return;
    if (this.lineDone) { if (token === " ") this.nextLine(); return; }
    if (!this.t0) this.t0 = this.now();
    this.keysPressed++;
    const i = this.typed.length;
    if (i >= this.target.length || token !== this.target[i] || this.matchLength() < i) this.errors++;
    this.typed.push(token);
    this.autoFill();
    this.checkLineDone();
  }

  /** 백스페이스: 마지막 키 하나를 지운다. 자동으로 채운 글자는 함께 지나간다 */
  backspace(): void {
    if (this.finished || this.lineDone || !this.typed.length) return;
    const t = this.typed, g = this.target;
    while (t.length && !this.canType(t[t.length - 1]) && t[t.length - 1] === g[t.length - 1]) t.pop();
    if (t.length) t.pop();
  }

  /** 다음 줄로 (Enter 또는 줄을 다 친 뒤 Space). 마지막 줄이면 종료 */
  nextLine(): void {
    if (!this.lineDone || this.finished) return;
    if (this.lineIndex < this.lines.length - 1) {
      this.doneKeys = this.correctKeys();
      if (this.pausedAt) { this.pausedTotal += this.now() - this.pausedAt; this.pausedAt = 0; }
      this.lineIndex++;
      this.loadLine();
    } else {
      this.finished = true;
    }
  }

  /** 순 타수: 맞게 입력된 키 중 자판으로 칠 수 있는 것만 */
  correctKeys(): number {
    let n = 0;
    const m = this.matchLength();
    for (let i = 0; i < m; i++) if (this.canType(this.target[i])) n++;
    return this.doneKeys + n;
  }

  /** 걸린 시간(초). 줄을 다 친 뒤 기다린 시간은 빠진다 */
  elapsedSeconds(): number {
    if (!this.t0) return 0;
    return ((this.pausedAt || this.now()) - this.t0 - this.pausedTotal) / 1000;
  }

  /**
   * 기록. live=true(연습 중 표시)이면 1초 이하일 때 분당 타수 0,
   * 결과 화면에서는 최소 0.5초로 나눈다(아주 짧은 글에서 무한대 방지).
   */
  stats(live = false): Stats {
    const seconds = this.elapsedSeconds();
    const correct = this.correctKeys();
    const kpm = live
      ? (seconds > 1 ? Math.round((correct / seconds) * 60) : 0)
      : Math.round((correct / Math.max(seconds, 0.5)) * 60);
    const accuracy = this.keysPressed ? Math.round(((this.keysPressed - this.errors) / this.keysPressed) * 100) : 100;
    return { keysPerMinute: kpm, accuracy, seconds, correctKeys: correct, keysPressed: this.keysPressed, errors: this.errors };
  }

  private loadLine(): void {
    this.target = [...this.lines[this.lineIndex]].flatMap(strokes);
    this.typed = [];
    this.lineDone = false;
    this.autoFill();
    this.checkLineDone();
  }

  /** 자판에 없는 글자는 맞게 친 상태일 때 자동으로 채운다 */
  private autoFill(): void {
    if (this.matchLength() < this.typed.length) return;
    while (this.typed.length < this.target.length && !this.canType(this.target[this.typed.length])) {
      this.typed.push(this.target[this.typed.length]);
    }
  }

  private checkLineDone(): void {
    if (this.typed.length === this.target.length && this.matchLength() === this.target.length) {
      this.lineDone = true;
      if (this.t0 && !this.pausedAt) this.pausedAt = this.now();
    }
  }
}
