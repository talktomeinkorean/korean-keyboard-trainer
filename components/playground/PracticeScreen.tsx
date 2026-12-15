'use client';

import { useEffect, useState } from 'react';
import { composeTokens, SHIFTED, strokes } from '@/lib/playground/hangul/compose';
import { romanize } from '@/lib/playground/hangul/romanize';
import {
  canType,
  CODE_TO_JAMO,
  guideFor,
  MOBILE_BREAKPOINT_PX,
  rowsFor,
  type Guide,
  type KeyDef,
  type Layer,
  type Layout,
  type Row,
} from '@/lib/playground/keyboard/layouts';
import { PracticeSession } from '@/lib/playground/practice/session';
import { OnScreenKeyboard, keyOutput } from './OnScreenKeyboard';

/** Key Guide 가 가리키는 키를 지금 배열에서 찾는다 */
function guideKey(guide: Guide | null, rows: Row[]): KeyDef | null {
  if (!guide) return null;
  if (guide.type === 'key') return guide.key;
  for (const row of rows) {
    for (const d of row) if (d.k === 'fn' && d.t === guide.type) return d;
  }
  return null;
}

const mmss = (seconds: number) => {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

interface Props {
  text: string;
  onEdit: () => void;
}

export function PracticeScreen({ text, onEdit }: Props) {
  const [session, setSession] = useState(() => new PracticeSession(text, { canType }));
  const [, setTick] = useState(0);
  const [shift, setShift] = useState(false);
  const [layer, setLayer] = useState<Layer>('ko');
  const [english, setEnglish] = useState(false);
  const [layout, setLayout] = useState<Layout>('desktop');
  const [showRoman, setShowRoman] = useState(true);
  const [showGuide, setShowGuide] = useState(true);
  const redraw = () => setTick((t) => t + 1);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX}px)`);
    const sync = () => setLayout(mq.matches ? 'mobile' : 'desktop');
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // SPEC 5-4: 기록 표시는 0.5초마다 새로 그린다
  useEffect(() => {
    if (session.finished) return;
    const id = setInterval(redraw, 500);
    return () => clearInterval(id);
  }, [session]);

  function press(token: string) {
    session.press(token);
    redraw();
  }

  function handleKey(def: KeyDef) {
    if (def.k === 'dead' || def.k === 'gap') return;
    if (def.k === 'fn') {
      if (def.t === 'back') session.backspace();
      else if (def.t === 'space') {
        if (session.lineDone) session.nextLine();
        else session.press(' ');
      }
      else if (def.t === 'enter') session.nextLine();
      else if (def.t === 'shift') return setShift((s) => !s);
      else if (def.t === 'lang') return setEnglish((e) => !e);
      else if (def.t === 'layer') return setLayer((l) => (l === 'ko' ? 'num' : 'ko'));
      return redraw();
    }
    const out =
      def.k === 'jamo' && english ? (shift ? def.lat : def.lat.toLowerCase()) : keyOutput(def, shift);
    if (out) press(out);
    if (shift) setShift(false);
  }

  // 실제 키보드
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        session.backspace();
        return redraw();
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        session.nextLine();
        return redraw();
      }
      if (e.key === ' ') {
        e.preventDefault();
        if (session.lineDone) session.nextLine();
        else session.press(' ');
        return redraw();
      }
      if (e.key.length !== 1) return;
      const jamo = !english && /^[A-Za-z]$/.test(e.key) ? CODE_TO_JAMO[e.code] : null;
      e.preventDefault();
      press(jamo ? (e.shiftKey ? (SHIFTED[jamo] ?? jamo) : jamo) : e.key);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const stats = session.stats(!session.finished);

  if (session.finished) {
    return (
      <ResultScreen
        lines={session.lines.length}
        stats={session.stats()}
        onRetry={() => {
          setSession(new PracticeSession(text, { canType }));
          redraw();
        }}
      />
    );
  }

  const line = session.lines[session.lineIndex];
  // 맞게 친 토큰 수를 글자 수로 바꾼다 — 한 글자가 2~4타다
  const matched = session.matchLength();
  let used = 0;
  let doneChars = 0;
  for (const ch of line) {
    const n = strokes(ch).length;
    if (used + n > matched) break;
    used += n;
    doneChars++;
  }
  const error = matched < session.typed.length;
  const typedText = composeTokens(session.typed);
  const rows = rowsFor(layout, layer);
  const guide = showGuide ? guideKey(guideFor(session.next ?? '', layout, layer, english), rows) : null;

  return (
    <>
      <div className="mb-[10px] flex w-full items-center justify-between gap-[8px]">
        <button type="button" onClick={onEdit} className="font-dmsans text-[13px] font-medium text-[#5c8499]">
          ← Edit text
        </button>
        <span className="font-dmsans text-[13px] font-medium text-[#5c8499]">
          Line {session.lineIndex + 1} / {session.lines.length}
        </span>
        <button
          type="button"
          aria-pressed={showRoman}
          onClick={() => setShowRoman((v) => !v)}
          className={`rounded-[6px] border-[1.5px] px-[9px] py-[5px] font-dmsans text-[12px] font-medium ${
            showRoman ? 'border-[#8166ff] bg-[#eae5ff] text-[#8166ff]' : 'border-[#36454d] bg-white text-[#36454d]'
          }`}
        >
          Romanize
        </button>
      </div>

      <div className="w-full rounded-[8px] border-[1.5px] border-[#36454d] bg-white px-[16px] py-[16px] text-left shadow-[0_4px_0_0_rgba(54,69,77,0.12)]">
        <p className="font-pretendard text-[26px] leading-[1.5] font-medium">
          <span className="text-[#36454d]/35">{line.slice(0, doneChars)}</span>
          <span className={error ? 'text-[#ff5e23] underline' : 'underline decoration-[#8166ff] decoration-2'}>
            {line.slice(doneChars, doneChars + 1)}
          </span>
          <span>{line.slice(doneChars + 1)}</span>
        </p>

        {showRoman && (
          <p className="mt-[6px] font-dmsans text-[13px] leading-[1.6] text-[#5c8499]">{romanize(line)}</p>
        )}

        <div className="mt-[12px] min-h-[44px] rounded-[6px] border border-dashed border-[#36454d]/22 bg-[#fdfff0] px-[12px] py-[8px]">
          <span className={`font-pretendard text-[20px] ${error ? 'text-[#ff5e23]' : 'text-[#36454d]'}`}>
            {typedText}
          </span>
        </div>

        {error && (
          <p className="mt-[8px] font-dmsans text-[12.5px] font-medium text-[#ff5e23]">Oops! Press ⌫ to fix it</p>
        )}
        {session.lineDone && !error && (
          <p className="mt-[8px] font-dmsans text-[12.5px] font-medium text-[#36454d]">
            ✓ Press Enter or Space to see your result
          </p>
        )}
      </div>

      <div className="mt-[10px] w-full">
        <OnScreenKeyboard
          layout={layout}
          layer={layer}
          shift={shift}
          english={english}
          highlight={guide}
          onKey={handleKey}
        />
      </div>

      <div className="mt-[10px] flex w-full items-center gap-[14px] rounded-[8px] border-[1.5px] border-[#36454d] bg-white px-[14px] py-[10px]">
        <Stat label="KEYS/MIN" value={String(stats.keysPerMinute)} />
        <Stat label="ACCURACY" value={`${stats.accuracy}%`} />
        <Stat label="TIME" value={mmss(stats.seconds)} />
        <button
          type="button"
          aria-pressed={showGuide}
          onClick={() => setShowGuide((v) => !v)}
          className={`ml-auto rounded-[6px] border-[1.5px] px-[9px] py-[5px] font-dmsans text-[12px] font-medium ${
            showGuide ? 'border-[#8166ff] bg-[#eae5ff] text-[#8166ff]' : 'border-[#36454d] bg-white text-[#36454d]'
          }`}
        >
          Key Guide
        </button>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex flex-col">
      <small className="font-dmsans text-[10px] font-medium tracking-[0.4px] text-[#7d9fb2]">{label}</small>
      <b className="font-dmmono text-[18px] font-medium leading-[1.2]">{value}</b>
    </span>
  );
}

function ResultScreen({
  lines,
  stats,
  onRetry,
}: {
  lines: number;
  stats: { keysPerMinute: number; accuracy: number; seconds: number };
  onRetry: () => void;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-[14px] rounded-[8px] border-[1.5px] border-[#36454d] bg-white px-[16px] py-[24px] shadow-[0_4px_0_0_rgba(54,69,77,0.12)]">
      <h2 className="font-dmsans text-[24px] font-bold">Nice work! 잘했어요!</h2>
      <p className="font-dmsans text-[13px] text-[#5c8499]">
        {lines} {lines === 1 ? 'line' : 'lines'} of your own text
      </p>

      <div className="flex w-full justify-center gap-[10px]">
        <Tile label="KEYS/MIN" value={String(stats.keysPerMinute)} />
        <Tile label="ACCURACY" value={`${stats.accuracy}%`} />
        <Tile label="TIME" value={mmss(stats.seconds)} />
      </div>

      <div className="mt-[4px] flex w-full max-w-[320px] flex-col gap-[10px]">
        <button
          type="button"
          onClick={onRetry}
          className="h-[48px] rounded-[3px] border border-[#36454d] bg-[#8ceb97] font-dmsans text-[16px] font-medium shadow-[inset_0_3px_0_0_rgba(255,255,255,0.35),inset_0_-4px_0_0_rgba(54,69,77,0.32)]"
        >
          Try again
        </button>
        <a
          href="https://ttmik.me/4yub10b"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[48px] items-center justify-center rounded-[3px] border border-[#36454d] bg-[#a79bff] font-dmsans text-[16px] font-medium shadow-[inset_0_3px_0_0_rgba(255,255,255,0.35),inset_0_-4px_0_0_rgba(54,69,77,0.32)]"
        >
          Learn Korean →
        </a>
      </div>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex flex-1 flex-col items-center rounded-[6px] border border-[#36454d]/22 bg-[#fdfff0] py-[10px]">
      <b className="font-dmmono text-[24px] font-medium leading-[1.1]">{value}</b>
      <small className="font-dmsans text-[10px] font-medium tracking-[0.4px] text-[#7d9fb2]">{label}</small>
    </span>
  );
}
