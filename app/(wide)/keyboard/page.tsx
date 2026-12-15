import { Suspense } from 'react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { KeyboardPage } from '@/components/playground/KeyboardPage';
import { OwnTextTip } from '@/components/playground/OwnTextTip';

// SPEC 1. meta description 은 QA 후 받기로 한 문구라 임시다.
export const metadata: Metadata = pageMetadata({
  title: 'Korean Keyboard | Hangeul Typing',
  description:
    'Type Korean online with an on-screen Hangeul keyboard, see the romanization, and practice your own text.',
  path: '/keyboard',
});

export default function KeyboardRoute() {
  return (
    <main className="flex flex-col items-center gap-[10px]">
      <h1 className="mt-[6px] font-dmsans text-[30px] font-bold leading-[1.33]">Korean Keyboard</h1>
      <Suspense fallback={null}>
        <OwnTextTip />
      </Suspense>
      <KeyboardPage />

      <section className="mt-[6px] w-full text-left">
        <h2 className="mt-[12px] mb-[4px] font-dmsans text-[16px] font-bold">How to type in Korean</h2>
        <p className="font-dmsans text-[13.5px] leading-[1.6] text-[#5c8499]">
          Tap the keys on the screen, or just type on your own keyboard — the English letter keys produce
          Hangeul, so <b className="font-bold">Q</b> types ㅂ. Hold <b className="font-bold">Shift</b> for the
          double consonants (ㅃ, ㅉ, ㄸ, ㄲ, ㅆ) and ㅒ, ㅖ. Turn <b className="font-bold">Romanize</b> on to read
          how it sounds.
        </p>

        <h2 className="mt-[12px] mb-[4px] font-dmsans text-[16px] font-bold">Practice with your own text</h2>
        <p className="font-dmsans text-[13.5px] leading-[1.6] text-[#5c8499]">
          Paste song lyrics, a K-drama line, or anything you want to learn, then press{' '}
          <b className="font-bold">Practice this text</b> to type it one line at a time with your speed and
          accuracy measured.
        </p>
      </section>
    </main>
  );
}
