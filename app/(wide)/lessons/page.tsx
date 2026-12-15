import Link from 'next/link';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// SPEC 1: 탭 이름은 Practice. meta description 은 QA 후 받기로 한 문구라 임시다.
export const metadata: Metadata = pageMetadata({
  title: 'Practice | Hangeul Typing',
  description: 'Learn to type in Korean step by step — letters, vocabulary, sentences, and long text.',
  path: '/lessons',
});

/** 프로토타입 .mbtn — 1px 테두리에 위아래 inset 으로 두께를 준 버튼 */
const BUTTON =
  'flex h-[54px] flex-col items-center justify-center gap-[2px] rounded-[3px] ' +
  'border border-[#36454d] px-[44px] text-center ' +
  'shadow-[inset_0_3px_0_0_rgba(255,255,255,0.35),inset_0_-4px_0_0_rgba(54,69,77,0.32)]';

const LESSONS = [
  { label: 'Basics', href: '/lessons/consonants-vowels' },
  { label: 'Vocabulary', href: '/lessons/vocabulary' },
  { label: 'Sentences', href: '/lessons/short-sentences' },
  { label: 'Long Text', href: '/lessons/long-text' },
] as const;

export default function PracticeHubPage() {
  return (
    <main className="flex flex-col items-center gap-[10px] text-center">
      <h1 className="mt-[6px] font-dmsans text-[30px] font-bold leading-[1.33]">Practice</h1>
      <p className="mb-[10px] font-dmsans text-[14px] leading-[1.6] text-[#5c8499]">
        Learn to type in Korean, step by step.
      </p>

      <nav className="flex w-full max-w-[320px] flex-col gap-[14px]">
        {LESSONS.map((lesson) => (
          <Link key={lesson.href} href={lesson.href} className={`${BUTTON} bg-[#a79bff]`}>
            <span className="font-dmsans text-[18px] font-medium leading-[1.33]">{lesson.label}</span>
          </Link>
        ))}

        {/* 내 글 연습은 입력기 화면으로 보낸다 (SPEC 1: 진입 표시는 쿼리로) */}
        <Link href="/keyboard?from=own-text" className={`${BUTTON} h-[74px] bg-white`}>
          <span className="font-dmsans text-[18px] font-medium leading-[1.33]">Your Own Text</span>
          <span className="font-dmsans text-[11.5px] leading-[1.3] text-[#36454d]/75">
            Paste any Korean text and practice it
          </span>
        </Link>
      </nav>
    </main>
  );
}
