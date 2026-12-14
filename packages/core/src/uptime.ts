/**
 * 運作狀況條 uptime（contracts/uptime.json）：一天一根；正常用中性灰（異常才跳出來）、降級琥珀、中斷紅、無資料淡色。
 * 每根都有讀屏文字（例：10/24・中斷 18 分鐘）；旁邊一定附文字摘要（可用率、目前狀態）。滑過提示見 core/celltip.ts。
 */
import { cx } from './dom';

export type UptimeStatus = 'ok' | 'degraded' | 'down' | 'none';
export interface UptimeDay { date: string; status: UptimeStatus; note?: string }
const CLS: Record<UptimeStatus, string> = { ok: '', degraded: 'deg', down: 'down', none: 'none' };
const WORD: Record<UptimeStatus, string> = { ok: '正常', degraded: '降級', down: '中斷', none: '無資料' };

/** '2026-12-03' → '12/03' */
export const shortDate = (iso: string) => { const [, m, d] = iso.split('-'); return `${+m}/${d}`; };
export const uptimeDayClass = (d: UptimeDay) => CLS[d.status] || undefined;
export const uptimeDayText = (d: UptimeDay) => `${shortDate(d.date)}・${d.note || WORD[d.status]}`;
export const uptimeLabel = (label: string, n: number) => `${label} 近 ${n} 天運作狀況`;
export const uptimeClass = (size?: 'sm' | 'md') => cx('upt', size === 'sm' && 'sm');
