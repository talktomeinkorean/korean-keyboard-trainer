'use client';

import type { KeyDef, Layer, Layout, Row } from '@/lib/playground/keyboard/layouts';
import { rowsFor } from '@/lib/playground/keyboard/layouts';
import { SHIFTED } from '@/lib/playground/hangul/compose';

/** 이 키를 눌렀을 때 나올 글자 (Shift 반영). 기능 키면 null */
export function keyOutput(def: KeyDef, shift: boolean): string | null {
  if (def.k === 'jamo') return shift ? (SHIFTED[def.j] ?? def.j) : def.j;
  if (def.k === 'char') return shift ? (def.s ?? def.c) : def.c;
  return null;
}

interface Props {
  layout: Layout;
  layer: Layer;
  shift: boolean;
  /** 지금 영문 상태인지 — 자모 키에 영문 글자를 보여준다 */
  english: boolean;
  /** Key Guide 로 강조할 키. 같은 객체를 넘겨야 맞는다 */
  highlight?: KeyDef | null;
  onKey: (def: KeyDef) => void;
}

/** 프로토타입 .key — 1px 테두리에 2px 그림자를 깐 납작한 키 */
const KEY =
  'flex h-[46px] flex-col items-center justify-center gap-[1px] rounded-[6px] ' +
  'border border-[#36454d] leading-none';

function label(def: KeyDef, shift: boolean, english: boolean): string {
  if (def.k === 'jamo') return english ? (shift ? def.lat : def.lat.toLowerCase()) : keyOutput(def, shift)!;
  if (def.k === 'char') return keyOutput(def, shift)!;
  // gap 은 호출 전에 걸러진다
  return def.k === 'gap' ? '' : def.label;
}

export function OnScreenKeyboard({ layout, layer, shift, english, highlight, onKey }: Props) {
  const rows: Row[] = rowsFor(layout, layer);

  return (
    <div className="flex flex-col gap-[6px]">
      {rows.map((row, ri) => (
        <div key={ri} className="flex gap-[4px]">
          {row.map((def, ki) => {
            const grow = { flex: `${def.w ?? 1} 1 0` };
            if (def.k === 'gap') return <span key={ki} style={grow} aria-hidden />;

            const text = label(def, shift, english);
            const fn = def.k === 'fn' || def.k === 'dead';
            const lit = highlight === def;
            return (
              <button
                key={ki}
                type="button"
                style={grow}
                disabled={def.k === 'dead'}
                aria-label={text}
                aria-pressed={def.k === 'fn' && def.t === 'shift' ? shift : undefined}
                onMouseDown={(e) => e.preventDefault()} // 입력칸 포커스를 뺏지 않는다
                onClick={() => onKey(def)}
                className={`${KEY} ${
                  lit
                    ? 'bg-[#8ceb97] shadow-[0_2px_0_0_rgba(54,69,77,0.22)]'
                    : def.k === 'dead'
                      ? 'bg-[#eae5ff]'
                      : fn
                        ? 'bg-[#eae5ff] shadow-[0_2px_0_0_rgba(54,69,77,0.22)]'
                        : 'bg-white shadow-[0_2px_0_0_rgba(54,69,77,0.22)]'
                } ${def.k === 'fn' && def.t === 'shift' && shift ? 'ring-[1.5px] ring-[#8166ff]' : ''}`}
              >
                <span
                  className={
                    fn
                      ? 'font-dmsans text-[12px] font-medium'
                      : def.k === 'jamo'
                        ? 'font-pretendard text-[16px] font-bold'
                        : 'font-dmsans text-[15px] font-bold'
                  }
                >
                  {text}
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
