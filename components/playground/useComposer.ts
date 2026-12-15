'use client';

import { useCallback, useState } from 'react';
import { composeTokens, strokes } from '@/lib/playground/hangul/compose';

/** 글자열 → 자모 토큰. strokes 는 한글이 아니면 글자를 그대로 돌려준다. */
export const toTokens = (text: string): string[] => [...text].flatMap((ch) => strokes(ch));

interface History {
  past: string[][];
  tokens: string[];
  future: string[][];
}

const EMPTY: History = { past: [], tokens: [], future: [] };

/**
 * 입력칸의 자모 토큰과 undo/redo.
 * 화면에 보이는 글은 토큰을 조합한 결과다 — ⌫ 가 음절이 아니라 자모 하나를 지우도록.
 */
export function useComposer() {
  const [history, setHistory] = useState<History>(EMPTY);
  const text = composeTokens(history.tokens);

  const commit = useCallback((next: (prev: string[]) => string[]) => {
    setHistory((h) => {
      const tokens = next(h.tokens);
      if (tokens === h.tokens) return h;
      return { past: [...h.past, h.tokens], tokens, future: [] };
    });
  }, []);

  const push = useCallback((token: string) => commit((t) => [...t, token]), [commit]);
  const backspace = useCallback(() => commit((t) => (t.length ? t.slice(0, -1) : t)), [commit]);
  const clear = useCallback(() => commit((t) => (t.length ? [] : t)), [commit]);
  /** 붙여넣기·휴대폰 자판처럼 글 전체가 한 번에 바뀌는 경우 */
  const replace = useCallback((value: string) => commit(() => toTokens(value)), [commit]);

  const undo = useCallback(() => {
    setHistory((h) => {
      const prev = h.past.at(-1);
      if (!prev) return h;
      return { past: h.past.slice(0, -1), tokens: prev, future: [h.tokens, ...h.future] };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((h) => {
      const [next, ...rest] = h.future;
      if (!next) return h;
      return { past: [...h.past, h.tokens], tokens: next, future: rest };
    });
  }, []);

  return {
    text,
    tokens: history.tokens,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    push,
    backspace,
    clear,
    replace,
    undo,
    redo,
  };
}
