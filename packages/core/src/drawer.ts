/**
 * 側邊抽屜 drawer（contracts/drawer.json）：Esc、點遮罩關閉；焦點移進抽屜並留在裡面；關閉後焦點回到原按鈕；鎖住背景捲動。
 */
import { cx } from './dom';

export type DrawerSide = 'right' | 'left';
export const drawerClass = (open: boolean, side: DrawerSide = 'right') => cx('dw', open && 'open', side === 'left' && 'left');
/** 浮起時鋪滿視窗；關閉時不擋點擊（抽屜滑出、遮罩淡出的動畫照樣跑） */
export const drawerOverlayStyle = (open: boolean) => ({ position: 'fixed', inset: '0', zIndex: '1000', height: 'auto', borderRadius: '0', pointerEvents: open ? 'auto' : 'none' } as const);
let seq = 0;
export const drawerTitleId = () => `cc-dw-t${++seq}`;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const focusables = (panel: Element | null | undefined) => [...(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((el) => el.getClientRects().length);
/** 打開：焦點落在抽屜第一個可聚焦的元素（通常是關閉鈕） */
export const focusDrawer = (panel: Element | null | undefined) => focusables(panel)[0]?.focus();
/** 抽屜上的按鍵：Esc＝關閉；Tab 在抽屜內循環。回傳 true＝已處理 */
export function drawerKey(panel: Element | null | undefined, e: { key: string; shiftKey: boolean }, close: () => void): boolean {
  if (e.key === 'Escape') { close(); return true; }
  if (e.key !== 'Tab') return false;
  const f = focusables(panel);
  if (!f.length) return true;
  const i = f.indexOf(document.activeElement as HTMLElement);
  if (e.shiftKey ? i <= 0 : i === f.length - 1) { f[e.shiftKey ? f.length - 1 : 0].focus(); return true; }
  return false;
}
let locks = 0, prevOverflow = '';
/** 鎖住背景捲動；回傳解鎖函式（多個抽屜同時開也只還原一次） */
export function lockScroll(): () => void {
  const html = document.documentElement;
  if (locks++ === 0) { prevOverflow = html.style.overflow; html.style.overflow = 'hidden'; }
  let done = false;
  return () => { if (done) return; done = true; if (--locks === 0) html.style.overflow = prevOverflow; };
}
