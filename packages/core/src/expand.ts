/**
 * 展開全文 expand（contracts/expand.json）：長文字先顯示幾行（--xpd-n），超過才出現按鈕；展開、收合時高度平滑變化，減少動態時直接切換。
 */
import { cx } from './dom';

export const EXPAND_MORE = '展開全文';
export const EXPAND_LESS = '收合';
export const expandClass = (o: { over?: boolean; open?: boolean }) => cx('xpd', o.over && 'over', o.open && 'open');
export const expandStyle = (lines?: number): Record<string, string> => (lines ? { '--xpd-n': String(lines) } : {});

/** 暫時收合來量（同一個畫面更新內還原，看不到閃動） */
function collapsed<T>(root: HTMLElement, fn: () => T): T {
  const open = root.classList.contains('open');
  if (open) root.classList.remove('open');
  try { return fn(); } finally { if (open) root.classList.add('open'); }
}
export const isOver = (root: HTMLElement, c: HTMLElement) => collapsed(root, () => c.scrollHeight > c.clientHeight + 1);
export const collapsedHeight = (root: HTMLElement, c: HTMLElement) => collapsed(root, () => c.getBoundingClientRect().height);

/** 內容有沒有超過行數：寬度、內容改變時重算；回傳停止函式 */
export function watchOver(root: HTMLElement, c: HTMLElement, cb: (over: boolean) => void) {
  let last: boolean | null = null;
  const upd = () => { if (c.getAnimations?.().length) return; const o = isOver(root, c); if (o !== last) { last = o; cb(o); } };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(upd) : null;
  const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(upd) : null;
  ro?.observe(c); mo?.observe(c, { childList: true, subtree: true, characterData: true }); mo?.observe(root, { attributes: true, attributeFilter: ['style'] });
  upd();
  return () => { ro?.disconnect(); mo?.disconnect(); };
}

/** 高度從 from 滑到 to；減少動態或不支援時立刻完成。中途再點會取消前一次（前一次的 done 不會呼叫） */
export function slideHeight(c: HTMLElement, from: number, to: number, done?: () => void) {
  c.getAnimations?.().forEach((a) => a.cancel());
  if (!c.animate || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { done?.(); return; }
  const k = parseFloat(getComputedStyle(c).getPropertyValue('--dur')) || 1;
  c.animate({ height: [from + 'px', to + 'px'] }, { duration: 320 * k, easing: 'cubic-bezier(.32, .72, 0, 1)' }).finished.then(() => done?.(), () => {});
}
