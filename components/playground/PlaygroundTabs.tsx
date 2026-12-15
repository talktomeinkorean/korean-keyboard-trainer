'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** 상단 탭 (SPEC 2). 홈을 뺀 모든 놀이터 화면에 붙는다. */
const TABS = [
  { label: 'Keyboard', href: '/keyboard' },
  { label: 'Practice', href: '/lessons' },
  { label: 'Games', href: '/games' },
] as const;

/**
 * 좌측 로고 → 홈, 우측 탭 묶음. 프로토타입 .gnav 수치 그대로:
 * 알약 테두리 1.5px, 안쪽 여백 3px, 탭 간격 4px, 탭 글씨 13px/500.
 */
export function PlaygroundTabs() {
  const pathname = usePathname();

  return (
    <nav className="mb-[18px] flex items-center justify-between gap-[12px]">
      <Link href="/" className="shrink-0 rounded-[2px] bg-[#36454d] px-[6px] py-[5px]">
        {/* eslint-disable-next-line @next/next/no-img-element -- 고정 크기 로고라 최적화가 필요 없다 */}
        <img src="/home/ttmik-logo.svg" alt="Talk To Me In Korean" className="block w-[56px]" />
      </Link>

      <div className="flex items-center gap-[4px] rounded-full border-[1.5px] border-[#36454d] bg-white/80 p-[3px]">
        {TABS.map((tab) => {
          // /lessons/<카테고리> 같은 하위 주소에서도 해당 탭을 강조한다
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={`rounded-full px-[14px] py-[6px] font-dmsans text-[13px] font-medium ${
                active ? 'bg-[#36454d] text-white' : 'text-[#36454d]'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
