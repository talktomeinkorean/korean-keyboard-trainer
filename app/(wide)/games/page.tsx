import Link from 'next/link';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// SPEC 1. meta description 은 QA 후 받기로 한 문구라 임시다.
export const metadata: Metadata = pageMetadata({
  title: 'Hangeul Games | Hangeul Typing',
  description: 'Free Korean word games and puzzles for learners — type Hangeul and race across Seoul.',
  path: '/games',
});

/** 프로토타입 .race-card — 아이콘 / 설명 / 화살표 3칸 */
const CARD = 'grid grid-cols-[52px_1fr_auto] items-center gap-[14px] rounded-[8px] px-[16px] py-[14px] text-left';

export default function GamesPage() {
  return (
    <main className="flex flex-col items-center gap-[10px]">
      <h1 className="mt-[6px] font-dmsans text-[30px] font-bold leading-[1.33]">Hangeul Games</h1>
      <p className="mb-[10px] max-w-[420px] text-center font-dmsans text-[14px] leading-[1.6] text-[#5c8499]">
        Free Korean word games and puzzles for learners.
      </p>

      <Link
        href="/race"
        className={`${CARD} w-full border-[1.5px] border-[#2d63c8] shadow-[inset_0_3px_0_0_rgba(255,255,255,0.4),inset_0_-5px_0_0_rgba(54,69,77,0.22)]`}
      >
        {/* 달리기 스프라이트 시트(64px 4프레임)의 첫 칸만 52px 로 줄여 쓴다 */}
        <span
          aria-hidden
          className="size-[52px] bg-[url('/race/run_sheet.webp')] bg-[length:208px_52px] bg-left bg-no-repeat"
        />
        <span className="font-dmsans">
          <b className="block text-[18px] font-bold leading-[1.33]">Typing Race</b>
          <span className="text-[12.5px] leading-[1.35] text-[#36454d]/80">
            Type Korean words and race across Seoul.
          </span>
        </span>
        <span aria-hidden className="text-[22px] leading-none">
          →
        </span>
      </Link>

      <div className={`${CARD} mt-[10px] w-full border-[1.5px] border-dashed border-[#7d9fb2] bg-white`}>
        <span
          aria-hidden
          className="grid size-[52px] place-items-center rounded-[8px] border-[1.5px] border-dashed border-[#7d9fb2] text-[22px] font-bold text-[#7d9fb2]"
        >
          ?
        </span>
        <span className="font-dmsans">
          <b className="block text-[18px] font-bold leading-[1.33] text-[#7d9fb2]">Coming Soon</b>
          <span className="text-[12.5px] leading-[1.35] text-[#36454d]/80">
            More Hangeul games are on the way.
          </span>
        </span>
      </div>
    </main>
  );
}
