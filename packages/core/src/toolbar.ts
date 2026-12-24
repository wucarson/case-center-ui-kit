/**
 * 工具列 toolbar（contracts/toolbar.json）：一排低調按鈕作用在旁邊的內容上。
 * 只有一個按鈕在 Tab 順序裡；方向鍵移到前後一個（頭尾相接；直向用上下），Home／End 到頭尾；
 * 停用用 aria-disabled：方向鍵還走得到，按了沒反應。
 */
import { cx } from './dom';

export const toolbarClass = (o: { floating?: boolean; vertical?: boolean } = {}) => cx('tbar', o.floating && 'fl', o.vertical && 'v');
export const toolbarButtonClass = (o: { iconOnly?: boolean; danger?: boolean } = {}) => cx('b2', o.iconOnly && 'ico', o.danger && 'dng');

const items = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [role="button"]'));
const setCurrent = (list: HTMLElement[], cur: HTMLElement) => list.forEach((x) => { const t = x === cur ? 0 : -1; if (x.tabIndex !== t || !x.hasAttribute('tabindex')) x.tabIndex = t; });

/** 接上鍵盤與 Tab 順序；按鈕增減時自動重排。回傳停止函式 */
export function bindToolbar(root: HTMLElement) {
  const sync = () => { const l = items(root); if (l.length) setCurrent(l, l.find((x) => x.getAttribute('tabindex') === '0') ?? l[0]); };
  const onKey = (e: KeyboardEvent) => {
    const l = items(root), i = l.indexOf((e.target as HTMLElement).closest<HTMLElement>('button, a, [role="button"]')!);
    if (i < 0) return;
    const v = root.getAttribute('aria-orientation') === 'vertical';
    const go = { [v ? 'ArrowDown' : 'ArrowRight']: i + 1, [v ? 'ArrowUp' : 'ArrowLeft']: i - 1, Home: 0, End: l.length - 1 }[e.key];
    if (go === undefined) return;
    e.preventDefault();
    const n = l[(go + l.length) % l.length];
    setCurrent(l, n); n.focus();
  };
  const onFocus = (e: FocusEvent) => { const l = items(root), t = l.find((x) => x === e.target); if (t) setCurrent(l, t); };
  // 捕獲階段就擋下停用按鈕的點擊，框架的事件不會觸發
  const onClick = (e: MouseEvent) => { if ((e.target as Element).closest('[aria-disabled="true"]')) { e.preventDefault(); e.stopImmediatePropagation(); } };
  const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(sync) : null;
  root.addEventListener('keydown', onKey); root.addEventListener('focusin', onFocus); root.addEventListener('click', onClick, true);
  mo?.observe(root, { childList: true, subtree: true });
  sync();
  return () => { root.removeEventListener('keydown', onKey); root.removeEventListener('focusin', onFocus); root.removeEventListener('click', onClick, true); mo?.disconnect(); };
}
