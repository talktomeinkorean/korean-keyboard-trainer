'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * Practice 의 Your Own Text 로 들어왔을 때만 뜨는 안내 (SPEC 4-7).
 * useSearchParams 는 감싼 Suspense 안쪽을 클라이언트 렌더로 돌리므로,
 * 자판과 입력칸이 정적 HTML 에 남도록 이 배너만 따로 떼어 뒀다.
 */
export function OwnTextTip() {
  const fromOwnText = useSearchParams().get('from') === 'own-text';
  const [open, setOpen] = useState(true);
  if (!fromOwnText || !open) return null;

  return (
    <div className="flex w-full items-start gap-[8px] rounded-[6px] border-[1.5px] border-[#8166ff] bg-[#eae5ff] px-[12px] py-[9px] text-left font-dmsans text-[12.5px] leading-[1.45] text-[#36454d]">
      <span className="flex-1">
        Paste the Korean text you want to practice, then press <b className="font-bold">Practice this text</b>.
      </span>
      <button type="button" aria-label="Dismiss" onClick={() => setOpen(false)} className="text-[14px] leading-none">
        ×
      </button>
    </div>
  );
}
