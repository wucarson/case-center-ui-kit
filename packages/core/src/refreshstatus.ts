/**
 * 自動更新指示 refresh-status（contracts/refresh-status.json）：資料多久前更新、是否還連著。
 * 正常時安靜；超過 staleAfter 秒沒更新、連線中斷才有底色。秒數變動不唸，狀態改變才唸一次。
 */
import { cx } from './dom';
import type { DeviceStatus } from './statusgrid';

export type RefreshState = 'ok' | 'busy' | 'stale' | 'offline' | 'paused';
export type Moment = string | number | Date;
export interface RefreshInput { age: number | null; staleAfter: number; loading?: boolean; online?: boolean; paused?: boolean; retryIn?: number | null }

const span = (s: number) => (s < 60 ? `${s} 秒` : s < 3600 ? `${Math.floor(s / 60)} 分鐘` : s < 86400 ? `${Math.floor(s / 3600)} 小時` : `${Math.floor(s / 86400)} 天`);
const secs = (ms: number) => Math.max(0, Math.floor(ms / 1000));
/** 幾秒前（不會小於 0） */
export const ageSeconds = (at: Moment | null | undefined, now = Date.now()) => (at == null ? null : secs(now - new Date(at).getTime()));
/** 還有幾秒（不會小於 0） */
export const untilSeconds = (at: Moment | null | undefined, now = Date.now()) => (at == null ? null : secs(new Date(at).getTime() - now + 999));
/** 「剛剛」「5 秒前」「3 分鐘前」 */
export const agoText = (at: Moment, now = Date.now()) => { const s = ageSeconds(at, now)!; return s < 1 ? '剛剛' : `${span(s)}前`; };

export const refreshState = (o: RefreshInput): RefreshState =>
  (o.paused ? 'paused' : o.loading ? 'busy' : o.online === false ? 'offline' : o.age != null && o.age > o.staleAfter ? 'stale' : 'ok');
export function refreshText(o: RefreshInput): string {
  const s = refreshState(o);
  if (s === 'paused') return '已暫停更新';
  if (s === 'offline') return o.retryIn ? `連線中斷，${o.retryIn} 秒後重試` : '連線中斷';
  if (s === 'busy' && o.online === false) return '重新連線中';
  if (o.age == null) return s === 'busy' ? '更新中' : '尚未更新';
  if (s === 'stale') return `資料已 ${span(o.age)}沒更新`;
  return o.age < 1 ? '剛剛更新' : `${span(o.age)}前更新`;
}
export const REFRESH_ACTION: Partial<Record<RefreshState, string>> = { stale: '立即更新', offline: '立即重試', paused: '繼續' };
export const refreshClass = (s: RefreshState) => cx('frs', s !== 'ok' && s !== 'busy' && s);
export const refreshMark = (s: RefreshState): DeviceStatus => (s === 'stale' ? 'warn' : s === 'offline' ? 'off' : 'ok');
export const REFRESH_PAUSE = '<path d="M8 5v14M16 5v14"/>';

/** 狀態改變時要唸的文字；沒有要唸的回傳 null（更新中不唸） */
export function refreshAnnounce(prev: RefreshState, next: RefreshState, text: string): string | null {
  if (prev === next || next === 'busy') return null;
  if (next === 'offline') return '連線中斷';
  if (next === 'ok') return '已恢復更新';
  return text;
}
/** 更新中不算換狀態：回傳下一次比較用的狀態 */
export const refreshSettled = (prev: RefreshState, next: RefreshState) => (next === 'busy' ? prev : next);
