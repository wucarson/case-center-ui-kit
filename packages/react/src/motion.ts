import { useEffect, useRef, useState, type RefObject } from 'react';
import { ENTER_TARGETS, flyIn, growIn, growStart, type GrowPhase } from '@wucarson/amoebic-core/motion';
import { countUp } from '@wucarson/amoebic-core/metrics';
import { useIsoLayoutEffect } from './util';

export type { GrowPhase };

/** 第一次顯示的階段（animate 時 zero → grow → done；否則一開始就是 done）。ready＝資料到了才開始。規則在 core/motion.ts。 */
export function useGrow(animate?: boolean, ready = true): GrowPhase {
  const [p, setP] = useState<GrowPhase>(() => growStart(animate));
  useEffect(() => (ready && p !== 'done' ? growIn(setP) : undefined), [ready]);   // eslint-disable-line react-hooks/exhaustive-deps
  return p;
}

/**
 * 數字跑動：animate 時第一次顯示從 from 滾到 value，之後換值從舊值滾到新值；字串不滾。
 * 回傳給 <b className="num"> 的 ref。
 */
export function useCount<T extends HTMLElement>(value: number | string, animate?: boolean, from = 0, digits?: number): RefObject<T> {
  const el = useRef<T>(null);
  const prev = useRef<number | string | null>(null);
  useIsoLayoutEffect(() => {
    const old = prev.current; prev.current = value;
    if (!animate || !el.current || typeof value !== 'number') return;
    const start = old === null ? from : old;
    if (typeof start === 'number') return countUp(el.current, start, value, undefined, digits);
  }, [value, animate]);   // eslint-disable-line react-hooks/exhaustive-deps
  return el;
}

/**
 * 整頁進場（飛入）：放在頁面最外層（通常是 .ly-page）。第一次顯示時數字卡、摘要、內容區塊依位置飛入，標題列淡入；
 * 減少動態效果時不播。selector 可改要飛入的區塊（預設 ENTER_TARGETS；任何元素加 data-enter 也會飛入）。
 *   const page = useRef<HTMLDivElement>(null); usePageEnter(page);
 * 伺服器渲染（例：Next.js）：.ly-page 加 data-entering，進場前不會先閃出內容（開始飛入時自動拿掉）。
 *   <div ref={page} className="ly-page" data-layout="dashboard">…</div>
 */
export function usePageEnter(ref: RefObject<Element>, enabled = true, selector: string = ENTER_TARGETS) {
  useIsoLayoutEffect(() => (enabled && ref.current ? flyIn(ref.current, selector) : undefined), []);   // eslint-disable-line react-hooks/exhaustive-deps
}
