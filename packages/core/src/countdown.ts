/**
 * 倒數 countdown（contracts/countdown.json）：<time datetime> 標示剩餘時間；數字用跳動數字滾過去。
 * 不是即時讀報區：讀屏讀到時才念，不會每秒念。
 */
import { cx } from './dom';

export type CountdownVariant = 'default' | 'tiles' | 'inline';
const U: [string, number, string, string][] = [['d', 86400, '天', '天'], ['h', 3600, '時', '小時'], ['m', 60, '分', '分'], ['s', 1, '秒', '秒']];

/** 剩下幾秒（不會小於 0） */
export const remainingSeconds = (to: string | number | Date, now = Date.now()) => Math.max(0, Math.floor((new Date(to).getTime() - now) / 1000));
/** units 由 d h m s 組成；最大的單位會吸收更大的量（例：只顯示 hms 時，2 天算 48 時）；inline 用「小時」並且不補零 */
export function countdownParts(sec: number, units = 'dhms', inline = false) {
  let r = Math.max(0, Math.floor(sec));
  return U.filter((u) => units.includes(u[0])).map(([k, s, l, li]) => { const v = Math.floor(r / s); r -= v * s; return { key: k, value: inline ? String(v) : String(v).padStart(2, '0'), label: inline ? li : l }; });
}
/** datetime 屬性：P2DT14H5M30S；結束是 PT0S */
export function countdownISO(sec: number) {
  let r = Math.max(0, Math.floor(sec));
  if (!r) return 'PT0S';
  const d = Math.floor(r / 86400); r -= d * 86400;
  const h = Math.floor(r / 3600); r -= h * 3600;
  const m = Math.floor(r / 60), s = r - m * 60;
  return `P${d ? `${d}D` : ''}T${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s}S`;
}
/** warn＝剩餘時間少於 warnWithin 秒（琥珀）；end＝結束（數字變淡、方塊變平） */
export const countdownClass = (variant: CountdownVariant = 'default', warn = false, ended = false) => cx('cd', variant !== 'default' && variant, warn && !ended && 'warn', ended && 'end');
