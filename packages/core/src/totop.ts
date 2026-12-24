/**
 * 返回頂端 back-to-top（contracts/back-to-top.json）：捲過幾個畫面高才浮出，點了平滑捲回頂端（減少動態時直接跳）。
 * 看不到時移出 Tab 順序；回到頂端後焦點交給捲動區（整頁是 main 或 body），不會停在消失的按鈕上。
 */
import { cx } from './dom';

export const TOP_LABEL = '回到頂端';
export const TOP_ICON = '<path d="M12 4.5l7 7-1.4 1.4-4.6-4.6v11.2h-2V8.3l-4.6 4.6L5 11.5z"/>';
export const toTopClass = (o: { inside?: boolean; show?: boolean }) => cx('to-top', o.inside && 'in', o.show && 'show');

const page = () => document.scrollingElement as HTMLElement;
/** 捲過 threshold 個畫面高（捲動區＝區塊高）才顯示；回傳停止函式 */
export function watchToTop(target: HTMLElement | null | undefined, threshold: number, cb: (show: boolean) => void) {
  let raf = 0, last: boolean | null = null;
  const upd = () => { raf = 0; const el = target ?? page(), on = el.scrollTop > (target ? target.clientHeight : innerHeight) * threshold; if (on !== last) { last = on; cb(on); } };
  const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
  const src: HTMLElement | Window = target ?? window;
  src.addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
  upd();
  return () => { cancelAnimationFrame(raf); src.removeEventListener('scroll', on); removeEventListener('resize', on); };
}
export function scrollToTop(target?: HTMLElement | null) {
  (target ?? page()).scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const f = target ?? document.querySelector<HTMLElement>('main') ?? document.body;
  if (f.tabIndex < 0 && !f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1');
  f.focus({ preventScroll: true });
}
