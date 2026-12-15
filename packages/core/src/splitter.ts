/**
 * 分隔欄 splitter（contracts/splitter.json）：兩欄（.v 上下）之間 8px 的把手 role=separator；--split＝第一欄的比例（%）。
 * aria-valuenow／min／max 都是第一欄的百分比；方向鍵每次 10%，Home／End 到最小、最大，Enter 或雙擊回到預設。
 * persist：給一個名稱，比例存在 localStorage，下次還原。
 */
import { cx } from './dom';

export type SplitDirection = 'horizontal' | 'vertical';
export const SPLIT_STEP = 10;
export const clampSplit = (v: number, min: number, max: number) => Math.round(Math.max(min, Math.min(max, v)) * 10) / 10;
export const splitClass = (dir: SplitDirection = 'horizontal', disabled?: boolean) => cx('split', dir === 'vertical' && 'v', disabled && 'dis');
export const splitStyle = (v: number) => ({ '--split': `${v}%` });
/** 把手的 aria-orientation：左右並排時把手是直的（vertical） */
export const handleOrientation = (dir: SplitDirection = 'horizontal') => (dir === 'vertical' ? 'horizontal' : 'vertical');
export const handleClass = (drag?: boolean) => cx('split-h', drag && 'is-drag');

/** 按鍵 → 新的比例（null＝不處理） */
export function splitKey(key: string, v: number, o: { min: number; max: number; def: number; dir?: SplitDirection }): number | null {
  const inc = o.dir === 'vertical' ? 'ArrowDown' : 'ArrowRight', dec = o.dir === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
  if (key === inc) return clampSplit(v + SPLIT_STEP, o.min, o.max);
  if (key === dec) return clampSplit(v - SPLIT_STEP, o.min, o.max);
  if (key === 'Home') return o.min;
  if (key === 'End') return o.max;
  if (key === 'Enter') return o.def;
  return null;
}
/** 拖曳：指標位置 → 比例（扣掉把手 8px） */
export function splitFromPointer(box: DOMRect, x: number, y: number, dir: SplitDirection = 'horizontal') {
  return dir === 'vertical' ? ((y - box.top - 4) / (box.height - 8)) * 100 : ((x - box.left - 4) / (box.width - 8)) * 100;
}
/** 開始拖曳：回傳結束函式；onMove 收到新的比例（已限制範圍） */
export function dragSplit(handle: HTMLElement, box: HTMLElement, e: PointerEvent, o: { min: number; max: number; dir?: SplitDirection }, onMove: (v: number) => void, onEnd?: () => void) {
  e.preventDefault();
  handle.setPointerCapture?.(e.pointerId);
  handle.focus({ preventScroll: true, focusVisible: false } as FocusOptions);   // 滑鼠拖曳不顯示焦點框
  const r = box.getBoundingClientRect();
  const mv = (ev: PointerEvent) => onMove(clampSplit(splitFromPointer(r, ev.clientX, ev.clientY, o.dir), o.min, o.max));
  const up = () => { handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); onEnd?.(); };
  handle.addEventListener('pointermove', mv);
  handle.addEventListener('pointerup', up);
  handle.addEventListener('pointercancel', up);
  return up;
}
export const loadSplit = (key: string | undefined, fallback: number) => {
  if (!key || typeof localStorage === 'undefined') return fallback;
  const v = Number(localStorage.getItem('amoebic-split:' + key));
  return Number.isFinite(v) && v > 0 ? v : fallback;
};
export const saveSplit = (key: string | undefined, v: number) => { if (key && typeof localStorage !== 'undefined') try { localStorage.setItem('amoebic-split:' + key, String(v)); } catch { /* 無痕模式 */ } };
