'use client';

import { useEffect, useRef, useState } from 'react';
import { SHIFTED } from '@/lib/playground/hangul/compose';
import { romanize } from '@/lib/playground/hangul/romanize';
import {
  CODE_TO_JAMO,
  MOBILE_BREAKPOINT_PX,
  type KeyDef,
  type Layer,
  type Layout,
} from '@/lib/playground/keyboard/layouts';
import { SITE_URL } from '@/lib/site';
import { OnScreenKeyboard, keyOutput } from './OnScreenKeyboard';
import { useComposer } from './useComposer';

/** 입력칸 글자 크기 단계 (프로토타입 기본 34px) */
const SIZES = [26, 34, 44, 56];

const BTN =
  'inline-flex items-center gap-[4px] rounded-[6px] border-[1.5px] px-[9px] py-[6px] ' +
  'font-dmsans text-[13px] font-medium shadow-[0_2px_0_0_rgba(54,69,77,0.22)]';
const BTN_PLAIN = `${BTN} border-[#36454d] bg-white text-[#36454d]`;
const BTN_ON = `${BTN} border-[#8166ff] bg-[#eae5ff] text-[#8166ff]`;

const SHARE = (text: string, url: string) => [
  { label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}` },
  { label: 'Telegram', href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
  { label: 'X', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
  { label: 'LINE', href: `https://line.me/R/msg/text/?${encodeURIComponent(`${text}\n${url}`)}` },
  { label: 'Facebook (link only)', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
];

const SEARCH = (text: string) => [
  { label: 'Google', href: `https://www.google.com/search?q=${encodeURIComponent(text)}` },
  { label: 'Naver', href: `https://search.naver.com/search.naver?query=${encodeURIComponent(text)}` },
  { label: 'Naver 영어사전', href: `https://en.dict.naver.com/#/search?query=${encodeURIComponent(text)}` },
  { label: 'YouTube', href: `https://www.youtube.com/results?search_query=${encodeURIComponent(text)}` },
];

interface Props {
  onPractice: (text: string) => void;
}

export function KeyboardScreen({ onPractice }: Props) {
  const composer = useComposer();
  const [shift, setShift] = useState(false);
  const [layer, setLayer] = useState<Layer>('ko');
  const [english, setEnglish] = useState(false);
  const [layout, setLayout] = useState<Layout>('desktop');
  const [size, setSize] = useState(1);
  const [showRoman, setShowRoman] = useState(true);
  const [phoneKeyboard, setPhoneKeyboard] = useState(false);
  const [menu, setMenu] = useState<'share' | 'search' | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  // SPEC 2: 600px 이하는 모바일 자판
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX}px)`);
    const sync = () => setLayout(mq.matches ? 'mobile' : 'desktop');
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // 메뉴는 바깥을 누르면 닫힌다
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [menu]);

  const { text } = composer;

  /** 화면 자판 키 */
  function handleKey(def: KeyDef) {
    if (def.k === 'dead' || def.k === 'gap') return;
    if (def.k === 'fn') {
      if (def.t === 'back') composer.backspace();
      else if (def.t === 'space') composer.push(' ');
      else if (def.t === 'enter') composer.push('\n');
      else if (def.t === 'shift') setShift((s) => !s);
      else if (def.t === 'lang') setEnglish((e) => !e);
      else if (def.t === 'layer') setLayer((l) => (l === 'ko' ? 'num' : 'ko'));
      return;
    }
    const out =
      def.k === 'jamo' && english
        ? shift
          ? def.lat
          : def.lat.toLowerCase()
        : keyOutput(def, shift);
    if (out) composer.push(out);
    if (shift) setShift(false); // Shift 는 한 번만 먹는다
  }

  /** 실제 키보드 — 영문 자리에서 쳐도 한글이 들어간다 (SPEC 4-1) */
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      composer.backspace();
      return;
    }
    if (phoneKeyboard || english) return;
    if (!/^[A-Za-z]$/.test(e.key)) return;
    const jamo = CODE_TO_JAMO[e.code];
    if (!jamo) return;
    e.preventDefault();
    composer.push(e.shiftKey ? (SHIFTED[jamo] ?? jamo) : jamo);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* 권한이 없으면 조용히 넘어간다 — 사용자가 직접 복사하면 된다 */
    }
  }

  async function paste() {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) composer.replace(text + clip);
    } catch {
      /* 권한이 없으면 입력칸에 직접 붙여넣으면 된다 */
    }
  }

  const roman = showRoman ? romanize(text) : '';
  const url = `${SITE_URL}/keyboard`;

  return (
    <>
      <div className="w-full rounded-[8px] border-[1.5px] border-[#36454d] bg-white shadow-[0_4px_0_0_rgba(54,69,77,0.12)]">
        {/* 상단 버튼 줄 */}
        <div className="flex items-center gap-[6px] rounded-t-[7px] border-b border-[#36454d]/22 bg-[#fdfff0] px-[10px] py-[8px]">
          <button type="button" onClick={copy} className={`${BTN_ON} px-[11px] py-[5px]`}>
            Copy
          </button>
          <button type="button" onClick={paste} className={`${BTN_PLAIN} px-[11px] py-[5px]`}>
            Paste
          </button>
          <button
            type="button"
            aria-label="Undo"
            disabled={!composer.canUndo}
            onClick={composer.undo}
            className={`${BTN_PLAIN} px-[7px] py-[4px] disabled:opacity-40`}
          >
            ↺
          </button>
          <button
            type="button"
            aria-label="Redo"
            disabled={!composer.canRedo}
            onClick={composer.redo}
            className={`${BTN_PLAIN} px-[7px] py-[4px] disabled:opacity-40`}
          >
            ↻
          </button>
          <button type="button" onClick={composer.clear} className={`${BTN_PLAIN} px-[11px] py-[5px]`}>
            Clear
          </button>
        </div>

        {/* 입력칸 */}
        <textarea
          ref={areaRef}
          value={text}
          onChange={(e) => composer.replace(e.target.value)}
          onKeyDown={handleKeyDown}
          inputMode={phoneKeyboard ? 'text' : 'none'}
          placeholder="Type or paste Korean here."
          aria-label="Korean text"
          style={{ fontSize: SIZES[size] }}
          className="block h-[200px] w-full resize-none px-[14px] pt-[14px] pb-[6px] font-pretendard font-medium text-[#36454d] outline-none placeholder:text-[#7d9fb2]"
        />

        {/* 글자 크기 · 휴대폰 자판 · 글자 수 */}
        <div className="flex items-center gap-[8px] px-[10px] pt-[2px] pb-[8px] pr-[12px]">
          <span className="flex overflow-hidden rounded-[6px] border border-[#36454d]/22">
            <button
              type="button"
              aria-label="Larger text"
              disabled={size >= SIZES.length - 1}
              onClick={() => setSize((s) => Math.min(s + 1, SIZES.length - 1))}
              className="px-[9px] py-[3px] font-dmsans text-[13px] disabled:opacity-35"
            >
              +
            </button>
            <button
              type="button"
              aria-label="Smaller text"
              disabled={size <= 0}
              onClick={() => setSize((s) => Math.max(s - 1, 0))}
              className="border-l border-[#36454d]/22 px-[9px] py-[3px] font-dmsans text-[13px] disabled:opacity-35"
            >
              −
            </button>
          </span>

          <label className="flex items-center gap-[5px] font-dmsans text-[11px] font-medium text-[#7d9fb2]">
            <input
              type="checkbox"
              checked={phoneKeyboard}
              onChange={(e) => setPhoneKeyboard(e.target.checked)}
              className="size-[13px] accent-[#8166ff]"
            />
            Use phone keyboard
          </label>

          <span className="ml-auto font-dmsans text-[11px] font-medium text-[#7d9fb2]">
            {text.length} {text.length === 1 ? 'character' : 'characters'}
          </span>
        </div>

        {/* 로마자 */}
        {showRoman && (
          <div className="flex flex-col gap-[3px] border-t border-dashed border-[#36454d]/22 bg-[#fdfff0] px-[14px] pt-[8px] pb-[10px] text-left">
            <small className="font-dmsans text-[10px] font-medium text-[#5c8499]">Romanization</small>
            <span className="font-dmsans text-[14px] leading-[1.6] text-[#5c8499]">{roman || '—'}</span>
          </div>
        )}

        {/* 아래 버튼 줄 */}
        <div className="flex flex-wrap items-center gap-[6px] rounded-b-[7px] border-t border-[#36454d]/22 px-[10px] py-[8px]">
          <Dropdown
            label="Share"
            open={menu === 'share'}
            onToggle={() => setMenu((m) => (m === 'share' ? null : 'share'))}
            items={[
              { label: 'Save as text', onClick: () => saveText(text) },
              ...SHARE(text, url),
            ]}
          />
          <Dropdown
            label="Search"
            open={menu === 'search'}
            onToggle={() => setMenu((m) => (m === 'search' ? null : 'search'))}
            items={SEARCH(text)}
          />
          <a
            href={`https://translate.google.com/?sl=ko&tl=en&op=translate&text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={BTN_PLAIN}
          >
            Translate ↗
          </a>
          <button
            type="button"
            aria-pressed={showRoman}
            onClick={() => setShowRoman((v) => !v)}
            className={showRoman ? BTN_ON : BTN_PLAIN}
          >
            Romanize
          </button>
          <button
            type="button"
            disabled={!text.trim()}
            onClick={() => onPractice(text)}
            className={`${BTN} ml-auto border-[#2d63c8] bg-transparent text-[#36454d] disabled:opacity-40`}
          >
            Practice this text →
          </button>
        </div>
      </div>

      <div className="mt-[10px] w-full">
        <OnScreenKeyboard
          layout={layout}
          layer={layer}
          shift={shift}
          english={english}
          onKey={handleKey}
        />
      </div>
    </>
  );
}

function saveText(text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hangeul.txt';
  a.click();
  URL.revokeObjectURL(a.href);
}

interface Item {
  label: string;
  href?: string;
  onClick?: () => void;
}

function Dropdown({
  label,
  open,
  onToggle,
  items,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  items: Item[];
}) {
  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-expanded={open} onClick={onToggle} className={BTN_PLAIN}>
        {label} ▾
      </button>
      {open && (
        <ul className="absolute left-0 top-[calc(100%+4px)] z-10 min-w-[160px] overflow-hidden rounded-[6px] border-[1.5px] border-[#36454d] bg-white py-[2px] text-left shadow-[0_3px_0_0_rgba(54,69,77,0.22)]">
          {items.map((item) => (
            <li key={item.label}>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-[12px] py-[7px] font-dmsans text-[13px] hover:bg-[#eae5ff]"
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="block w-full px-[12px] py-[7px] text-left font-dmsans text-[13px] hover:bg-[#eae5ff]"
                >
                  {item.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
