/**
 * 按鈕下方的面板（音效、帳號選單）：用原生 <dialog>，不會被外層的裁切、毛玻璃困住；Esc、點面板外關閉，焦點留在面板裡，關閉後回到按鈕。
 */
export interface PanelOptions {
  /** 768px 以下從底部滑出（位置由樣式決定） */
  sheet?: boolean;
  /** 開或關時通知外殼更新 aria-expanded */
  change: (open: boolean) => void;
  /** 按 Esc：回傳 true＝自己處理（例：第二層先回上一層），不關閉 */
  back?: () => boolean;
}
export const SHEET_QUERY = '(max-width: 768px)';
export const isSheet = () => typeof matchMedia === 'function' && matchMedia(SHEET_QUERY).matches;

export class PanelControl {
  private off: (() => void) | null = null;
  constructor(private readonly dialog: HTMLDialogElement, private readonly anchor: HTMLElement, private readonly o: PanelOptions) {}
  get isOpen() { return this.dialog.open; }
  toggle() { if (this.dialog.open) this.close(); else this.open(); }
  close() { if (this.dialog.open) this.dialog.close(); }
  open() {
    const d = this.dialog;
    if (d.open) return;
    const mq = matchMedia(SHEET_QUERY), ac = new AbortController(), on = { signal: ac.signal };
    d.addEventListener('close', () => { this.off?.(); this.o.change(false); }, on);
    d.addEventListener('cancel', (e) => { if (e.target === d && this.o.back?.()) e.preventDefault(); }, on);
    // 按下與放開都在面板外才關：不會穿透點到底下的東西，從滑桿拖出去也不會誤關
    let out = false;
    const outside = (e: MouseEvent) => { const r = d.getBoundingClientRect(); return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); };
    d.addEventListener('pointerdown', (e) => { out = outside(e); }, on);
    d.addEventListener('click', (e) => { if (out && outside(e)) this.close(); out = false; }, on);
    addEventListener('resize', this.place, on);
    addEventListener('scroll', this.place, { ...on, passive: true });
    mq.addEventListener('change', () => { if (this.o.sheet) this.close(); }, on);
    this.off = () => { ac.abort(); this.off = null; };
    this.o.change(true);
    d.showModal();
    this.place();
    focusPanel(d);
  }
  /** 按鈕右緣對齊、下方 8px（在頂部列裡從頂部列底緣算）；左右至少離畫面 8px */
  private readonly place = () => {
    const d = this.dialog, s = d.style;
    if (this.o.sheet && isSheet()) { s.top = s.left = ''; return; }
    const r = this.anchor.getBoundingClientRect(), bar = this.anchor.closest('.ly-top')?.getBoundingClientRect().bottom, w = document.documentElement.clientWidth;
    s.top = `${Math.round(Math.min((bar ?? r.bottom) + 8, Math.max(8, innerHeight - d.offsetHeight - 8)))}px`;
    s.left = `${Math.round(Math.max(8, Math.min(r.right, w - 8) - d.offsetWidth))}px`;
  };
  destroy() { this.close(); this.off?.(); }
}
/** 焦點移到面板（或目前這一層）第一個看得到、可聚焦的元素 */
export function focusPanel(root: Element | null | undefined, selector = 'button, input, [tabindex="0"]') {
  [...(root?.querySelectorAll<HTMLElement>(selector) ?? [])].find((e) => e.tabIndex >= 0 && e.getClientRects().length)?.focus({ preventScroll: true });
}
