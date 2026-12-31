/**
 * 熱度格 heatmap（contracts/heatmap.json）：格子深淺＝數量（0–4 級，0＝沒有）；一欄一欄由上往下排（rows 格一欄）。
 * 每格有讀屏文字（標籤＋數量）；ol 要有名稱（量什麼、哪段期間）；圖例不讀出。滑過提示見 core/celltip.ts。
 */
import { cx } from './dom';

export interface HeatCell { label: string; value: number }
export const heatMax = (cells: HeatCell[]) => Math.max(1, ...cells.map((c) => c.value));
export const heatLevel = (v: number, max: number) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)));
export const heatCellClass = (v: number, max: number) => { const l = heatLevel(v, max); return l ? `l${l}` : undefined; };
export const heatCellText = (c: HeatCell, unit?: string) => `${c.label}・${c.value}${unit ? ` ${unit}` : ''}`;
/** fill＝撐滿寬度（時段格）；lg＝20px 格子 */
export const heatWrapClass = (size?: 'md' | 'lg', fill?: boolean) => cx('hm-w', fill && 'fill', size === 'lg' && 'lg');
/** 欄標籤：只畫有字的欄，位置用 grid-column；最後一欄沒字也留著，撐滿寬度時欄數才會和格子一樣 */
export const heatColLabels = (labels: string[] = []) => labels.map((label, i) => ({ label, col: i + 1 })).filter((x) => x.label || x.col === labels.length);
export const HEAT_LEVELS = [0, 1, 2, 3, 4] as const;

const WK = '日一二三四五六';
/** 日曆格的列標籤（一到日，只標一、三、五） */
export const CALENDAR_ROWS = ['一', '', '三', '', '五', '', ''];
/** 時段格的列標籤與欄標籤（0、6、12、18 時） */
export const HOUR_ROWS = ['一', '二', '三', '四', '五', '六', '日'];
export const HOUR_COLS = Array.from({ length: 24 }, (_, h) => (h % 6 === 0 ? `${h} 時` : ''));

/**
 * 日曆格：values 由舊到新，最後一個是 today，第一個要是星期一（一欄一週）。
 * 回傳格子（標籤「12/03（三）」）與欄標籤（每月第一週標「12月」）。
 */
export function calendarCells(today: string, values: number[]) {
  const [y, m, d] = today.split('-').map(Number), n = values.length;
  const day = (k: number) => new Date(y, m - 1, d - k);
  const cells: HeatCell[] = values.map((value, i) => { const t = day(n - 1 - i); return { label: `${t.getMonth() + 1}/${String(t.getDate()).padStart(2, '0')}（${WK[t.getDay()]}）`, value }; });
  const colLabels = Array.from({ length: Math.ceil(n / 7) }, (_, c) => { const t = day(n - 1 - c * 7); return t.getDate() <= 7 ? `${t.getMonth() + 1}月` : ''; });
  return { cells, colLabels, rowLabels: CALENDAR_ROWS };
}
