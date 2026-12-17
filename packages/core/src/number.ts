/**
 * 數字輸入 number-input（contracts/number-input.json）：減、加按鈕夾著數字欄位（role=spinbutton）。
 * 值夾在 min～max、對齊 step（從 min 起算）；上下鍵 ±1 格、PageUp／PageDown ±10 格、Home／End 到上下限；
 * 可直接輸入，Enter 或離開時才夾回範圍；按鈕長按 400ms 後連續加減（每 80ms，10 次後每 40ms）；到上下限那顆按鈕停用。
 * 按鈕 tabindex=-1：鍵盤用上下鍵就好，Tab 只停在輸入框。
 */
import { cx } from './dom';

export interface NumRange { min?: number; max?: number; step?: number }
export type NumSize = 'md' | 'sm';
export const NUM_HOLD_DELAY = 400;
export const numDecimals = (step = 1) => (String(step).split('.')[1] || '').length;
export const formatNum = (v: number, step = 1) => (Number.isFinite(v) ? v.toFixed(numDecimals(step)) : '');
/** 輸入的文字 → 數字（去掉單位、逗號）；看不懂就回 null */
export const parseNum = (s: string) => { const x = parseFloat(String(s).replace(/[^\d.\-]/g, '')); return Number.isNaN(x) ? null : x; };
export function snapNum(x: number, r: NumRange = {}) {
  const min = r.min ?? -Infinity, max = r.max ?? Infinity, step = r.step || 1;
  const base = Number.isFinite(min) ? min : 0;
  const n = base + Math.round((x - base) / step) * step;
  return +Math.min(max, Math.max(min, n)).toFixed(numDecimals(step));
}
/** 按鍵 → 新的值（null＝不處理；Enter 由元件自己提交輸入的文字） */
export function numKey(key: string, v: number, r: NumRange = {}): number | null {
  const step = r.step || 1;
  if (key === 'ArrowUp') return snapNum(v + step, r);
  if (key === 'ArrowDown') return snapNum(v - step, r);
  if (key === 'PageUp') return snapNum(v + step * 10, r);
  if (key === 'PageDown') return snapNum(v - step * 10, r);
  if (key === 'Home' && r.min != null && Number.isFinite(r.min)) return r.min;
  if (key === 'End' && r.max != null && Number.isFinite(r.max)) return r.max;
  return null;
}
export const atMin = (v: number, r: NumRange) => r.min != null && v <= r.min;
export const atMax = (v: number, r: NumRange) => r.max != null && v >= r.max;
export const numClass = (o: { size?: NumSize; invalid?: boolean; disabled?: boolean; readOnly?: boolean }) =>
  cx('numin', o.size === 'sm' && 'sm', o.invalid && 'bad', o.disabled && 'dis', !o.disabled && o.readOnly && 'ro');
export const numButtonClass = (dir: 'dec' | 'inc', pressed?: boolean) => cx('num-b', dir, pressed && 'is-press');
/** 讀屏念的值：有單位時「30 秒」 */
export const numValueText = (v: number, step = 1, unit?: string) => (unit ? formatNum(v, step) + ' ' + unit : undefined);
/** width：欄位寬度（字元數）→ --num-w */
export const numStyle = (width?: number): Record<string, string> => (width ? { '--num-w': width + 'ch' } : {});

/** 長按連續加減：先跑一次，400ms 後重複（每 80ms，10 次後每 40ms）；tick 回傳 false 就停。回傳停止函式 */
export function holdRepeat(tick: () => boolean, onStop?: () => void) {
  let t: ReturnType<typeof setTimeout> | undefined, n = 0, on = true;
  const stop = () => { if (!on) return; on = false; clearTimeout(t); onStop?.(); };
  if (!tick()) { stop(); return stop; }
  const rep = () => { n++; if (!tick()) return stop(); t = setTimeout(rep, n > 10 ? 40 : 80); };
  t = setTimeout(rep, NUM_HOLD_DELAY);
  return stop;
}
