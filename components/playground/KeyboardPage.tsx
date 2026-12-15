'use client';

import { useState } from 'react';
import { KeyboardScreen } from './KeyboardScreen';
import { PracticeScreen } from './PracticeScreen';

/**
 * /keyboard 의 두 모드. 내 글 연습은 주소를 바꾸지 않고 화면만 바뀐다 (SPEC 1).
 * 글은 저장하지 않는다 — 페이지를 벗어나면 사라진다 (SPEC 4-6).
 */
export function KeyboardPage() {
  const [practice, setPractice] = useState<string | null>(null);

  if (practice !== null) {
    return <PracticeScreen text={practice} onEdit={() => setPractice(null)} />;
  }
  return <KeyboardScreen onPractice={setPractice} />;
}
