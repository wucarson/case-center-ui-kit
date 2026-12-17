/**
 * 捲動區 scroll-area（contracts/scroll-area.json）：原生捲動；內容超出時，還有內容的那一端淡出（.fa 前端、.fb 後端），捲到底那端就不淡。
 * 內容超出才可用鍵盤聚焦（tabindex=0，role=region＋名稱）；沒超出就拿掉 tabindex，不多停一次 Tab。
 */
import { cx } from './dom';

export type ScrollDirection = 'vertical' | 'horizontal';
export interface ScrollEdges { over: boolean; start: boolean; end: boolean }
export const NO_EDGES: ScrollEdges = { over: false, start: false, end: false };
export const scrollAreaClass = (dir: ScrollDirection = 'vertical') => cx('scra', dir === 'horizontal' && 'h');
export const scrollViewClass = (e: ScrollEdges) => cx('scra-v', e.start && 'fa', e.end && 'fb');
/** height：最大高度（數字＝px）；超過才捲動 */
export const scrollAreaStyle = (height?: number | string): Record<string, string> => (height == null || height === '' ? {} : { '--scra-h': typeof height === 'number' ? height + 'px' : height });

export function scrollEdges(el: HTMLElement, dir: ScrollDirection = 'vertical'): ScrollEdges {
  const h = dir === 'horizontal';
  const pos = h ? el.scrollLeft : el.scrollTop, size = h ? el.clientWidth : el.clientHeight, all = h ? el.scrollWidth : el.scrollHeight;
  const over = all > size + 1;
  return { over, start: over && pos > 1, end: over && pos + size < all - 1 };
}
export const sameEdges = (a: ScrollEdges, b: ScrollEdges) => a.over === b.over && a.start === b.start && a.end === b.end;

/** 捲動、視窗或內容大小改變時重算；回傳停止函式 */
export function watchScrollEdges(el: HTMLElement, dir: ScrollDirection, cb: (e: ScrollEdges) => void) {
  let last: ScrollEdges | null = null;
  const upd = () => { const e = scrollEdges(el, dir); if (!last || !sameEdges(last, e)) { last = e; cb(e); } };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(upd) : null;
  const watchKids = () => { if (!ro) return; ro.disconnect(); ro.observe(el); for (const k of Array.from(el.children)) ro.observe(k); };
  const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(() => { watchKids(); upd(); }) : null;
  el.addEventListener('scroll', upd, { passive: true });
  watchKids();
  mo?.observe(el, { childList: true, subtree: true, characterData: true });
  upd();
  return () => { el.removeEventListener('scroll', upd); ro?.disconnect(); mo?.disconnect(); };
}
