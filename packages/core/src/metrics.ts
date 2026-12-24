/**
 * 數字呈現：統計卡 stat-row、分段統計條 segmented-bar（contracts/ 各一份）。
 */
import { cx } from './dom';
import type { IconName } from './icons';

/* ---- 統計卡 stat-row：一列重點數字，數字變動時滾動更新。 ---- */
export interface StatItem {
  label: string;
  value: number | string;
  /** 單位，例：件、小時 */
  unit?: string;
  /** 重點數字（主色） */
  hot?: boolean;
  /** 右上角圖示（選用；同一排全部都加）：32px 淡色底塊，重點卡用淡主色 */
  icon?: IconName;
}
export const statClass = (hot?: boolean) => cx('stat', hot && 'hot');
/** 外框 class；lead＝第一張是總數、後面是組成：放不下一排時總數佔滿一列，組成在下面並排（建議 3 張） */
export const statsClass = (lead?: boolean) => cx('stats', lead && 'lead');
/** 欄數跟著項目數 */
export const statsStyle = (n: number) => ({ '--n': String(n) });

/**
 * 數字滾動：從 from 跑到 to（900ms、先快後慢）。減少動態時直接寫結果。回傳取消函式。
 * 外殼只在「打開 animate」時用；預設直接顯示數字。
 */
/** 數字的顯示：加千分位（1,204）；字串照原樣 */
export const numText = (v: number | string) => (typeof v === 'number' ? v.toLocaleString('zh-TW') : v);

/** 固定小數位數 */
export const numFixed = (v: number, digits: number) => v.toLocaleString('zh-TW', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** 小數位數（最多 3 位，和 toLocaleString 預設一致）：滾動中跟最後的值同樣位數，6,428.6 不會滾成 6,429 */
export const decimalsOf = (v: number) => Math.min(3, (String(v).split('.')[1] ?? '').length);

/** 從 from 滾到 to（約 0.9 秒，先快後慢）；digits 固定小數位數（0.90 不會變 0.9）；減少動態效果時直接顯示 to。回傳取消 */
export function countUp(el: HTMLElement, from: number, to: number, ms = 900, digits?: number): () => void {
  const end = digits == null ? numText(to) : numFixed(to, digits);
  if (from === to || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) { el.textContent = end; return () => {}; }
  const d = digits ?? decimalsOf(to), f = (v: number) => v.toLocaleString('zh-TW', { minimumFractionDigits: d, maximumFractionDigits: d });
  const t0 = performance.now();
  let raf = 0;
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = k < 1 ? f(from + (to - from) * e) : end;
    if (k < 1) raf = requestAnimationFrame(step);
  };
  el.textContent = f(from);   // 第一幀前就顯示起點（第一次顯示時從 0 開始，不會先閃一下最終值）
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/* ---- 分段統計條 segmented-bar：一條橫條呈現各狀態比例，下方圖例附數量。 ---- */
export interface BarSegment {
  label: string;
  value: number;
  /** 顏色（CSS 值）；沒給依序用預設色 */
  color?: string;
}
export const SEGMENT_COLORS = ['var(--g2)', 'var(--warn)', 'var(--success)', 'var(--line-strong)', 'var(--g3)'];
export const segmentColor = (s: BarSegment, i: number) => s.color ?? SEGMENT_COLORS[i % SEGMENT_COLORS.length];
export const segmentTotal = (segs: BarSegment[]) => segs.reduce((a, s) => a + s.value, 0);
/** 比例條的一段：顏色與比例 */
export const segmentStyle = (s: BarSegment, i: number) => ({ '--c': segmentColor(s, i), '--f': String(s.value) });
export const legendDotStyle = (s: BarSegment, i: number) => ({ '--c': segmentColor(s, i) });
/** 比例條給讀屏的名稱：「進行中 43、待審核 18…」（顏色不是唯一資訊） */
export const segmentBarLabel = (segs: BarSegment[], unit: string) => `共 ${segmentTotal(segs)} ${unit}：${segs.map((s) => `${s.label} ${s.value}`).join('、')}`;
