/**
 * 狀態燈格 status-grid（contracts/status-grid.json）：一格一台設備的目前狀態；位置固定，正常安靜、異常才搶眼。
 * 狀態不只靠顏色：正常圓點、注意三角形、異常菱形、離線空心圓；每格都有讀屏文字。
 * 整組一個 Tab 停留點，方向鍵移動；被篩掉的格子停用、留在原位。
 */
import { hideCellTip, showCellTip } from './celltip';
import { cx } from './dom';

export type DeviceStatus = 'ok' | 'warn' | 'bad' | 'off';
export interface StatusGridItem { id: string; name: string; status: DeviceStatus; /** 一個數值（例：86°C） */ value?: string }
export type StatusGridSize = 'sm' | 'md' | 'lg';

export const STATUS_WORD: Record<DeviceStatus, string> = { ok: '正常', warn: '注意', bad: '異常', off: '離線' };
/** 由重到輕 */
export const STATUS_ORDER: DeviceStatus[] = ['bad', 'warn', 'off', 'ok'];
export const STATUS_FILTER_LABEL = '依狀態篩選';
/** 狀態符號 */
export const statusMarkClass = (s: DeviceStatus) => cx('stm', s !== 'ok' && s);

export const statusCount = (items: readonly StatusGridItem[], s: DeviceStatus) => items.filter((i) => i.status === s).length;
/** severity：異常排前面，同一種維持原順序 */
export const statusSort = (items: readonly StatusGridItem[], sort?: 'severity') => (sort ? [...items].sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)) : [...items]);
export const statusGridClass = (size?: StatusGridSize) => cx('sgd', size === 'sm' && 'sm', size === 'lg' && 'val');
export const statusDim = (item: StatusGridItem, filter: DeviceStatus | null | undefined) => !!filter && filter !== item.status;
export const statusCellClass = (item: StatusGridItem, dim: boolean) => cx('sgd-c', item.status !== 'ok' && item.status, dim && 'dim');
export const statusNameClass = (size?: StatusGridSize) => (size === 'sm' ? 'sr-t' : 'sgd-n');
/** 名稱後面的讀屏文字；lg 的數值看得到，不重複念 */
export const statusCellText = (item: StatusGridItem, size?: StatusGridSize) => `・${STATUS_WORD[item.status]}${item.value && size !== 'lg' ? `・${item.value}` : ''}`;

/** 有看不到的內容才需要提示：sm 的名稱、md 的數值 */
export const statusTip = (item: StatusGridItem, size?: StatusGridSize) => (size === 'sm' || (size !== 'lg' && item.value) ? '' : undefined);

const cells = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLButtonElement>('.sgd-c:not(:disabled)'));

/** 方向鍵的下一格：左右照順序；上下找最近一排裡最靠近的 */
export function statusGridMove(list: HTMLElement[], cur: HTMLElement, key: string): HTMLElement | null | undefined {
  const i = list.indexOf(cur);
  if (key === 'ArrowRight') return list[i + 1] ?? null;
  if (key === 'ArrowLeft') return list[i - 1] ?? null;
  if (key === 'Home') return list[0];
  if (key === 'End') return list[list.length - 1];
  if (key !== 'ArrowDown' && key !== 'ArrowUp') return undefined;
  const r = cur.getBoundingClientRect(), down = key === 'ArrowDown';
  let best: HTMLElement | null = null, by = Infinity, bx = Infinity;
  for (const e of list) {
    const b = e.getBoundingClientRect();
    if (down ? b.top < r.bottom - 1 : b.bottom > r.top + 1) continue;
    const y = Math.abs(b.top - r.top), x = Math.abs(b.left - r.left);
    if (y < by - 1 || (Math.abs(y - by) <= 1 && x < bx)) { best = e; by = y; bx = x; }
  }
  return best;
}

/** 接上鍵盤、Tab 停留點與提示（滑過、鍵盤移到時顯示名稱・狀態・數值；都看得到就不顯示）。回傳停止函式 */
export function bindStatusGrid(root: HTMLElement, tip?: HTMLElement | null) {
  const setCurrent = (l: HTMLElement[], cur: HTMLElement) => root.querySelectorAll<HTMLElement>('.sgd-c').forEach((x) => { const t = l.includes(x) && x === cur ? 0 : -1; if (x.getAttribute('tabindex') !== String(t)) x.tabIndex = t; });
  const sync = () => { const l = cells(root); if (l.length) setCurrent(l, l.find((x) => x.getAttribute('tabindex') === '0') ?? l[0]); };
  const cellOf = (e: Event) => (e.target as Element).closest<HTMLElement>('.sgd-c');
  const show = (c: HTMLElement | null) => { if (c?.hasAttribute('data-tip')) showCellTip(tip, c!); else hideCellTip(tip); };
  const onKey = (e: KeyboardEvent) => {
    const c = cellOf(e), l = cells(root); if (!c) return;
    if (e.key === 'Escape') { hideCellTip(tip); return; }
    const to = statusGridMove(l, c, e.key); if (to === undefined) return;
    e.preventDefault(); if (to) { setCurrent(l, to); to.focus(); }
  };
  const onFocus = (e: FocusEvent) => { const c = cellOf(e); if (!c) return; setCurrent(cells(root), c); if (c.matches(':focus-visible')) show(c); };
  const onOver = (e: MouseEvent) => show(cellOf(e));
  const hide = () => hideCellTip(tip);
  const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(sync) : null;
  root.addEventListener('keydown', onKey); root.addEventListener('focusin', onFocus); root.addEventListener('focusout', hide);
  root.addEventListener('mouseover', onOver); root.addEventListener('mouseleave', hide);
  mo?.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  sync();
  return () => { root.removeEventListener('keydown', onKey); root.removeEventListener('focusin', onFocus); root.removeEventListener('focusout', hide); root.removeEventListener('mouseover', onOver); root.removeEventListener('mouseleave', hide); mo?.disconnect(); };
}
