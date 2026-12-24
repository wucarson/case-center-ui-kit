/**
 * 頁籤、詳情頁籤（contracts/tabs.json、detail-tabs.json）的共用邏輯。
 * 左右鍵切換（循環）、Home／End 跳頭尾；選中項才能 Tab 進來。
 */
import { cx } from './dom';
import type { IconName } from './icons';
import type { MenuItem } from './menu';

/** 按鍵後要選的索引；不處理的鍵回傳 -1 */
export function tabsKey(key: string, i: number, n: number): number {
  if (key === 'ArrowRight') return (i + 1) % n;
  if (key === 'ArrowLeft') return (i - 1 + n) % n;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return -1;
}

/** out＝放不下，收進「更多」 */
export const tabClass = (on: boolean, out = false) => cx('tab', on && 'on', out && 'out');
export const detailTabClass = (on: boolean, out = false) => cx('dtab', on && 'on', out && 'out');

export interface DetailTabLabel { label: string; srCount?: string }
/** 數量的意思不明顯時，讀屏念「名稱，說法」 */
export const detailTabAriaLabel = (t: DetailTabLabel) => (t.srCount ? `${t.label}，${t.srCount}` : null);
/** 從 groupStarts 的 key 開始新的一組，前面畫分隔線（第一個不畫） */
export const detailTabSeparator = (i: number, key: string, groupStarts: string[] = []) => i > 0 && groupStarts.includes(key);

/* ---- 超出寬度：放不下的頁籤收進「更多」 ----
 * 所有頁籤都留在頁面上，放不下的加 .out（看不到、不佔位，但量得到寬度）。
 * 選中的頁籤一定看得到：原本放不下時排在「更多」左邊。
 */
export interface TabsFit {
  /** 看得到的索引（依原順序） */
  shown: number[];
  /** 收進「更多」的索引 */
  hidden: number[];
  /** 連選中的頁籤都放不下：名稱換行 */
  tight: boolean;
}
export interface TabsFitInput {
  /** 可用寬度 */
  avail: number;
  gap: number;
  widths: number[];
  /** 每個頁籤是不是新一組的開頭 */
  starts: boolean[];
  /** 分組線的寬度（含左右外距） */
  sep: number;
  /** 「更多」的寬度 */
  more: number;
  /** 選中的索引；沒有是 -1 */
  sel: number;
}

/** list 裡每個頁籤前面要不要畫分組線（中間的頁籤收起來時，分組仍然分得開） */
export const tabSeparators = (list: number[], starts: boolean[]) =>
  list.map((i, k) => k > 0 && starts.slice(list[k - 1] + 1, i + 1).some(Boolean));

const lineWidth = (list: number[], o: TabsFitInput) =>
  list.reduce((s, i) => s + o.widths[i], 0) + o.gap * Math.max(0, list.length - 1) + tabSeparators(list, o.starts).filter(Boolean).length * (o.sep + o.gap);

/** 算出哪些放得下；全部放得下回傳 null */
export function fitTabs(o: TabsFitInput): TabsFit | null {
  const all = o.widths.map((_, i) => i);
  if (lineWidth(all, o) <= o.avail + 0.5) return null;
  for (let k = all.length - 1; k >= 0; k--) {
    const shown = all.filter((i) => i < k || i === o.sel);
    if (shown.length === all.length) continue;
    const fits = lineWidth(shown, o) + (shown.length ? o.gap : 0) + o.more + o.gap <= o.avail + 0.5;
    if (fits || k === 0) return { shown, hidden: all.filter((i) => !shown.includes(i)), tight: !fits };
  }
  return null;
}

/** 方向鍵的下一站：看得到的頁籤依序，最後是「更多」（回傳 n）；不處理的鍵回傳 -1 */
export function tabsNext(key: string, at: number, n: number, fit: TabsFit | null): number {
  if (!fit) return tabsKey(key, at, n);
  const stops = [...fit.shown, n];
  const j = tabsKey(key, stops.indexOf(at), stops.length);
  return j < 0 ? -1 : stops[j];
}

export const TABS_MORE = '更多';
export const tabsMoreLabel = (n: number) => `更多頁籤，${n} 個`;
export const tabsRootClass = (fit: TabsFit | null) => cx(fit && 'has-more', fit?.tight && 'tight');
/** 「更多」上會打開選單的鍵 */
export const isTabsMoreOpenKey = (key: string) => key === 'Enter' || key === ' ' || key === 'ArrowDown';

/** 「更多」選單的項目：保留原順序、圖示、數量與分組線 */
export function tabsMoreItems(
  tabs: { key: string; label: string; icon?: IconName; count?: number | null; srCount?: string }[],
  fit: TabsFit, starts: boolean[], pick: (key: string) => void,
): MenuItem[] {
  const list = fit.hidden.filter((i) => i < tabs.length), seps = tabSeparators(list, starts);
  return list.flatMap((i, k): MenuItem[] => {
    const t = tabs[i];
    const it: MenuItem = { label: t.label, icon: t.icon, count: t.count ?? undefined, srLabel: detailTabAriaLabel(t) ?? undefined, onSelect: () => pick(t.key) };
    return seps[k] ? [{ separator: true }, it] : [it];
  });
}

/** 從選單選好後，焦點移到新選中的頁籤（等畫面更新完） */
export function focusSelectedTab(root: Element) {
  requestAnimationFrame(() => requestAnimationFrame(() => root.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus()));
}

/** 選單的左緣（相對頁籤列）：和「更多」靠右對齊，左邊不超出頁籤列；容器很窄時以不超出螢幕為準 */
export function tabsMenuX(moreRight: number, rootLeft: number, viewport: number): number {
  const x = Math.max(0, moreRight - MENU_WIDTH);
  return Math.round(Math.max(8 - rootLeft, Math.min(x, viewport - 8 - MENU_WIDTH - rootLeft)));
}

const MORE_WIDTH = 92, MENU_WIDTH = 210, SEP_WIDTH = 5;

/**
 * 盯著頁籤列的寬度（容器、字級、數量改變都會重算），結果不同時呼叫 cb。
 * 外殼每次更新畫面後呼叫 update()，移除時呼叫 stop()。
 */
export function watchTabs(root: HTMLElement, input: () => { sel: number; starts: boolean[] }, cb: (fit: TabsFit | null) => void) {
  let last: string | undefined;
  const seen = new Set<Element>();
  const measure = () => {
    if (!root.offsetWidth) return;   // 還沒顯示
    const cs = getComputedStyle(root), scale = root.getBoundingClientRect().width / root.offsetWidth || 1;
    const width = (e: Element) => e.getBoundingClientRect().width / scale;
    const more = root.querySelector<HTMLElement>(':scope > .tab-more');
    const tight = root.classList.contains('tight');
    if (tight) root.classList.remove('tight');   // 量名稱不換行時的寬度
    const o: TabsFitInput = {
      avail: root.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      gap: parseFloat(cs.columnGap) || 0,
      widths: [...root.querySelectorAll(':scope > [role="tab"]')].map(width),
      sep: SEP_WIDTH, more: more ? width(more) : MORE_WIDTH, ...input(),
    };
    if (tight) root.classList.add('tight');
    const fit = fitTabs(o);
    // 收起來的寬度用空白補回，容器才不會因為內容變少而縮小、展不回來
    if (fit) root.style.setProperty('--tabs-rest', Math.max(0, Math.ceil(lineWidth(o.widths.map((_, i) => i), o) - lineWidth(fit.shown, o) - o.more - o.gap * 2)) + 'px');
    else root.style.removeProperty('--tabs-rest');
    if (more) root.style.setProperty('--tabs-menu-x', tabsMenuX(more.offsetLeft + more.offsetWidth, root.getBoundingClientRect().left, document.documentElement.clientWidth) + 'px');
    const key = JSON.stringify(fit);
    if (key !== last) { last = key; cb(fit); }
  };
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  return {
    update() {
      const now = new Set<Element>([root, ...root.querySelectorAll(':scope > [role="tab"], :scope > .tab-more')]);
      seen.forEach((e) => { if (!now.has(e)) { ro?.unobserve(e); seen.delete(e); } });
      now.forEach((e) => { if (!seen.has(e)) { ro?.observe(e); seen.add(e); } });
      measure();
    },
    stop() { ro?.disconnect(); seen.clear(); },
  };
}
