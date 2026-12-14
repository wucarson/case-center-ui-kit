/**
 * 格子提示（運作狀況條、熱度格共用）：滑過格子時，固定定位在格子上方 8px 顯示格子的文字；左右不超出視窗；捲動時收起。
 * 提示元素：<span class="tt fix" aria-hidden="true">（讀屏念格子本身的文字，不念提示）。
 */
const EDGE = 8, GAP = 8;

/** 事件發生在哪一格（root 裡的 li） */
export function cellFromEvent(e: Event, root: Element | null | undefined): HTMLElement | null {
  const li = (e.target as Element | null)?.closest?.('li') as HTMLElement | null;
  return li && root?.contains(li) ? li : null;
}

export function showCellTip(tip: HTMLElement | null | undefined, cell: Element) {
  if (!tip) return;
  tip.textContent = cell.textContent;
  tip.classList.add('now');
  const r = cell.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = `${Math.max(EDGE, Math.min(window.innerWidth - w - EDGE, r.left + r.width / 2 - w / 2))}px`;
  tip.style.top = `${Math.max(EDGE, r.top - h - GAP)}px`;
  void tip.offsetWidth;
  tip.classList.remove('now');
  tip.classList.add('show');
  addEventListener('scroll', () => hideCellTip(tip), { capture: true, passive: true, once: true });
}

export const hideCellTip = (tip: HTMLElement | null | undefined) => tip?.classList.remove('show');

/** 滑過的格子加 .hv（變高、變深）；null＝全部移除 */
export function markCell(root: Element | null | undefined, cell: Element | null) {
  root?.querySelectorAll('li.hv').forEach((x) => x !== cell && x.classList.remove('hv'));
  cell?.classList.add('hv');
}
