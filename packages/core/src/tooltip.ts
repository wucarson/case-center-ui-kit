/**
 * 提示 tooltip（contracts/tooltip.json）：圖示按鈕、縮寫旁的幾個字說明。
 * 停留 500ms 出現；離開後 300ms 內移到別的按鈕免等；離開立即收；Esc 只關提示；
 * 鍵盤聚焦才顯示（滑鼠點擊不顯示）；觸控長按顯示、放開 1.5 秒後收；同一時間只顯示一個。
 * 標記：<span class="tt-w">觸發元素<span class="tt" role="tooltip">文字<kbd>/</kbd></span></span>
 */
export const TOOLTIP_DELAY = 500;
export const TOOLTIP_SKIP = 300;
/** 與觸發元素的距離、與視窗邊的最小距離（px） */
export const TOOLTIP_GAP = 6;
export const TOOLTIP_EDGE = 8;
export type TooltipSide = 'top' | 'bottom';

let seq = 0;
export const tooltipId = () => `cc-tt${++seq}`;

/** 提示的 class：show＝顯示；now＝免等（不做淡入）；below＝在下方 */
export const tooltipClass = (open: boolean, now: boolean, below: boolean) =>
  ['tt', open && 'show', open && now && 'now', below && 'below'].filter(Boolean).join(' ');

/**
 * defaultOpen（展示、截圖）時不自動換邊，照 side 畫；滑過、聚焦打開時才用這個算。
 * 位置：預設在上方，上方放不下（或指定 bottom 而下方放得下）時在下方；
 * 左右貼齊視窗時往內推（dx）。用觸發元素的位置與提示的尺寸（offsetWidth／Height）計算。
 */
export function tooltipPlace(trigger: { top: number; bottom: number; left: number; width: number }, tipW: number, tipH: number, side: TooltipSide = 'top', vw = window.innerWidth, vh = window.innerHeight) {
  const upOk = trigger.top - TOOLTIP_GAP - tipH >= TOOLTIP_EDGE;
  const downOk = trigger.bottom + TOOLTIP_GAP + tipH <= vh - TOOLTIP_EDGE;
  const below = side === 'bottom' ? downOk || !upOk : !upOk && downOk;
  const left = trigger.left + trigger.width / 2 - tipW / 2;
  const dx = left < TOOLTIP_EDGE ? TOOLTIP_EDGE - left : left + tipW > vw - TOOLTIP_EDGE ? vw - TOOLTIP_EDGE - left - tipW : 0;
  return { below, dx: Math.round(dx) };
}

/** 把提示接到觸發元素：外框第一個不是 .tt 的子元素加 aria-describedby（讀屏念成描述） */
export function tooltipTrigger(wrap: HTMLElement | null | undefined, id: string): HTMLElement | null {
  const el = wrap ? ([...wrap.children].find((c) => !c.classList.contains('tt')) as HTMLElement | undefined) ?? null : null;
  if (el) {
    const ids = (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((x) => x && x !== id);
    el.setAttribute('aria-describedby', [...ids, id].join(' '));
  }
  return el;
}

/* 全頁共用：目前顯示的那個、最後關閉的時間、最近是不是鍵盤操作 */
let current: TooltipControl | null = null;
let lastHide = 0;
let keyboard = false;
let installed = false;
function install() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  window.addEventListener('keydown', (e) => {
    keyboard = true;
    if (e.key === 'Escape' && current) { e.stopImmediatePropagation(); current.hide(); }   // 有提示時 Esc 只關提示
  }, true);
  window.addEventListener('pointerdown', () => { keyboard = false; }, true);
}

/** 狀態機（不依賴框架）：外殼把事件接進來，set 收到 open／now 後畫出來 */
export class TooltipControl {
  open = false;
  private timer = 0;
  constructor(private readonly set: (open: boolean, now: boolean) => void, public delay = TOOLTIP_DELAY) { install(); }
  private show(now: boolean) {
    if (current && current !== this) current.hide();
    current = this; this.open = true; this.set(true, now);
  }
  private soon(wait: number) {
    clearTimeout(this.timer);
    if (Date.now() - lastHide < TOOLTIP_SKIP) this.show(true);
    else this.timer = window.setTimeout(() => this.show(false), wait);
  }
  hide() {
    clearTimeout(this.timer);
    if (this.open) lastHide = Date.now();
    if (current === this) current = null;
    if (this.open) { this.open = false; this.set(false, false); }
  }
  /** pointerenter／pointerleave（只有滑鼠；觸控用長按） */
  enter(pointerType: string) { if (pointerType === 'mouse') this.soon(this.delay); }
  leave() { this.hide(); }
  /** focusin／focusout：鍵盤操作才顯示 */
  focus(el?: EventTarget | null) { if (keyboard || (el instanceof Element && el.matches(':focus-visible'))) this.soon(0); }
  blur() { this.hide(); }
  /** pointerdown／pointerup：滑鼠按下就收；觸控長按 delay 後顯示，放開 1.5 秒後收 */
  down(pointerType: string) {
    clearTimeout(this.timer);
    if (pointerType === 'mouse') this.hide();
    else this.timer = window.setTimeout(() => this.show(false), this.delay);
  }
  up(pointerType: string) {
    if (pointerType === 'mouse') return;
    clearTimeout(this.timer);
    if (this.open) this.timer = window.setTimeout(() => this.hide(), 1500);
  }
  dispose() { clearTimeout(this.timer); if (current === this) current = null; }
}
