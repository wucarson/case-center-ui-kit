/**
 * 本頁目錄 toc（contracts/toc.json）：捲動時標出目前段落，點了平滑捲到那一段；刻度滑到目前位置。
 * 項目的 id 就是段落標題的 id。上方有固定頁首時，在標題加 scroll-margin-top，停的位置與判斷都會跟著。
 */
export interface TocItem { id: string; title: string; /** 最多兩層 */ children?: { id: string; title: string }[] }
export const TOC_LABEL = '本頁目錄';
export const tocIds = (items: TocItem[]) => items.flatMap((i) => [i.id, ...(i.children ?? []).map((c) => c.id)]);

const scroller = (el: HTMLElement): HTMLElement | null => {
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p;
  return null;
};

export class TocSpy {
  private raf = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private locked = false;
  private readonly ro: ResizeObserver;
  constructor(private readonly nav: HTMLElement, private readonly ids: () => string[], private readonly change: (id: string) => void) {
    document.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
    addEventListener('resize', this.onScroll);
    this.ro = new ResizeObserver(() => this.mark());
    this.ro.observe(nav);
    this.read();
  }
  private readonly onScroll = () => {
    if (this.locked) { this.hold(); return; }
    this.raf ||= requestAnimationFrame(() => { this.raf = 0; if (!this.locked) this.read(); });
  };
  /** 點了之後捲動期間不改標示，停下來才放開 */
  private hold() { this.locked = true; clearTimeout(this.timer); this.timer = setTimeout(() => { this.locked = false; }, 200); }
  /** 依捲動位置找目前段落 */
  read() {
    const heads = this.ids().map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!heads.length) return;
    const box = scroller(heads[0]), top = box ? box.getBoundingClientRect().top + box.clientTop : 0, el = box ?? document.documentElement;
    let cur = heads[0];
    for (const h of heads) if (h.getBoundingClientRect().top - top - (parseFloat(getComputedStyle(h).scrollMarginTop) || 0) <= 4) cur = h;
    if (el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2) cur = heads[heads.length - 1];
    this.change(cur.id);
  }
  /** 點項目：平滑捲到那一段並把焦點移過去（減少動態時直接跳到）；開新分頁等組合鍵照瀏覽器原本的行為 */
  go(e: MouseEvent, id: string) {
    const to = document.getElementById(id);
    if (!to || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    this.hold();
    this.change(id);
    if (!to.hasAttribute('tabindex')) to.tabIndex = -1;
    to.focus({ preventScroll: true });
    to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  /** 刻度移到目前段落；目錄本身會捲動時，讓目前段落留在看得到的地方 */
  mark() {
    const nav = this.nav, a = nav.querySelector<HTMLElement>('a.on'), ind = nav.querySelector<HTMLElement>('.toc-i');
    if (!ind) return;
    const first = !ind.classList.contains('show');
    if (first) ind.style.transition = 'none';
    ind.classList.toggle('show', !!a && a.offsetHeight > 0);
    if (a) {
      ind.style.transform = `translateY(${a.offsetTop}px)`; ind.style.height = `${a.offsetHeight}px`;
      if (nav.scrollHeight > nav.clientHeight + 1) { const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect(); if (r.top < n.top) nav.scrollTop -= n.top - r.top + 8; else if (r.bottom > n.bottom) nav.scrollTop += r.bottom - n.bottom + 8; }
    }
    if (first) { void ind.offsetWidth; ind.style.transition = ''; }
  }
  destroy() {
    document.removeEventListener('scroll', this.onScroll, true); removeEventListener('resize', this.onScroll);
    this.ro.disconnect(); cancelAnimationFrame(this.raf); clearTimeout(this.timer);
  }
}
