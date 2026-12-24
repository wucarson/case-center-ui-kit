import { DestroyRef, Directive, ElementRef, afterNextRender, afterRenderEffect, computed, effect, inject, input, signal, untracked, type Signal } from '@angular/core';
import { ENTER_TARGETS, flyIn, growIn, growStart, type GrowPhase } from '@wucarson/amoebic-core/motion';
import { countUp } from '@wucarson/amoebic-core/metrics';

export type { GrowPhase };

/**
 * 第一次顯示的階段（animate 時 zero → grow → done；否則一開始就是 done）。規則在 core/motion.ts。
 * 在欄位初始化時呼叫；animate 只在第一次讀取時看一次（之後切換不重播）。
 */
export function growPhase(animate: () => boolean | undefined, ready?: () => boolean): Signal<GrowPhase> {
  const p = signal<GrowPhase | null>(null);
  const phase = computed(() => p() ?? untracked(() => growStart(animate())));
  const destroy = inject(DestroyRef);
  if (!ready) afterNextRender(() => { if (phase() === 'zero') destroy.onDestroy(growIn((v) => p.set(v))); });
  // 資料到了才開始
  else afterRenderEffect((onCleanup) => { if (ready() && untracked(phase) !== 'done') onCleanup(growIn((v) => p.set(v))); });
  return phase;
}

/**
 * 數字跑動：<b class="num" [ccCount]="n" [animate]="true" [from]="0">{{ n }}</b>
 * animate 時第一次顯示從 from 滾到 value，之後換值從舊值滾到新值；沒開 animate 不動 DOM。
 */
@Directive({ selector: '[ccCount]' })
export class CountNum {
  readonly value = input.required<number>({ alias: 'ccCount' });
  readonly animate = input(false);
  /** 第一次顯示的起點 */
  readonly from = input(0);
  /** 固定小數位數 */
  readonly digits = input<number>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private prev: number | null = null;
  constructor() {
    effect((onCleanup) => {
      const v = this.value(), old = this.prev;
      this.prev = v;
      if (untracked(this.animate)) onCleanup(countUp(this.el, old ?? untracked(this.from), v, undefined, untracked(this.digits)));
    });
  }
}

/**
 * 整頁進場（飛入）：放在頁面最外層（通常是 .ly-page）。第一次顯示時數字卡、摘要、內容區塊依位置飛入，標題列淡入；
 * 減少動態效果時不播。給 false 不播；給字串改要飛入的區塊（預設 ENTER_TARGETS；任何元素加 data-enter 也會飛入）。
 *   <div ccEnter class="ly-page" data-layout="dashboard">…</div>
 * 伺服器渲染（例：Angular SSR）：.ly-page 加 data-entering，進場前不會先閃出內容（開始飛入時自動拿掉）。
 */
@Directive({ selector: '[ccEnter]' })
export class PageEnter {
  readonly ccEnter = input<boolean | string>('');
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, destroy = inject(DestroyRef);
    afterNextRender(() => {
      const o = this.ccEnter();
      if (o === false) return;
      destroy.onDestroy(flyIn(host, typeof o === 'string' && o ? o : ENTER_TARGETS));
    });
  }
}
