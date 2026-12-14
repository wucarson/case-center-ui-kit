/**
 * 標記 mark（contracts/mark.json）：原生 <mark> 標出和目前情境相關的字；預設淡琥珀、brand 主色、line 底線；
 * 多筆符合時，目前這筆加 aria-current="true"（實色）。
 */
import { cx } from './dom';

export type MarkTone = 'default' | 'brand' | 'line';
export const markClass = (tone: MarkTone = 'default') => cx('mk', tone !== 'default' && tone);

/** 把 text 依 query 切段（不分大小寫）；match＝要包 mark 的段，n＝第幾個符合（從 0 起） */
export function highlightParts(text: string, query?: string): { text: string; match: boolean; n: number }[] {
  if (!query) return [{ text, match: false, n: -1 }];
  const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), out: { text: string; match: boolean; n: number }[] = [];
  let last = 0, n = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push({ text: text.slice(last, m.index), match: false, n: -1 });
    out.push({ text: m[0], match: true, n: n++ });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), match: false, n: -1 });
  return out;
}
