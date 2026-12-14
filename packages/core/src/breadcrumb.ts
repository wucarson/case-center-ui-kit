/**
 * 麵包屑 breadcrumb（contracts/breadcrumb.json）：超過 max 層時，第一層之後的中間層級收成「…」選單。
 */
export interface Crumb { label: string; href?: string }
export type CrumbEntry =
  | { kind: 'link'; item: Crumb; up: boolean }
  | { kind: 'current'; item: Crumb }
  | { kind: 'more'; items: Crumb[] };

/** 依 max 排出要顯示的層級；最後一層是目前頁面；up＝上一層（手機只顯示這層） */
export function crumbEntries(items: Crumb[], max = 4): CrumbEntry[] {
  const n = items.length, keep = Math.max(3, max);
  const at = (it: Crumb, i: number): CrumbEntry => (i === n - 1 ? { kind: 'current', item: it } : { kind: 'link', item: it, up: i === n - 2 });
  if (n <= keep) return items.map(at);
  const tail = keep - 1;
  return [at(items[0], 0), { kind: 'more', items: items.slice(1, n - tail) }, ...items.slice(n - tail).map((it, j) => at(it, n - tail + j))];
}
export const crumbMoreLabel = (n: number) => `顯示 ${n} 個上層`;
export const CRUMB_NAV_LABEL = '位置';
