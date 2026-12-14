import { Component, ElementRef, afterNextRender, afterRenderEffect, booleanAttribute, effect, inject, input, signal, viewChild } from '@angular/core';
import { TOOLTIP_DELAY, TooltipControl, tooltipClass, tooltipId, tooltipPlace, tooltipTrigger, type TooltipSide } from '@wucarson/amoebic-core/tooltip';

export type { TooltipSide };

/**
 * 提示：停留 0.5 秒出現、移到隔壁免等、Esc 只關提示；觸發元素放在裡面，自動加 aria-describedby。規則在 core/tooltip.ts。
 *   <span ccTooltip="搜尋" shortcut="/"><button ccButton variant="outline" icon="search" aria-label="搜尋"></button></span>
 */
@Component({
  selector: '[ccTooltip]',
  host: {
    class: 'tt-w',
    '(pointerenter)': 'ctl.enter($event.pointerType)',
    '(pointerleave)': 'ctl.leave()',
    '(pointerdown)': 'ctl.down($event.pointerType)',
    '(pointerup)': 'ctl.up($event.pointerType)',
    '(focusin)': 'ctl.focus($event.target)',
    '(focusout)': 'ctl.blur()',
  },
  template: `<ng-content /><span #tip [id]="id" [class]="cls()" role="tooltip" [style.--dx]="dx() ? dx() + 'px' : null">{{ label() }}@if (shortcut()) {<kbd>{{ shortcut() }}</kbd>}</span>`,
})
export class Tooltip {
  /** 提示文字：只寫幾個字 */
  readonly label = input.required<string>({ alias: 'ccTooltip' });
  /** 快捷鍵（選用），例：/、F */
  readonly shortcut = input<string>();
  /** 偏好的位置：頁首工具列用 bottom；放不下時自動換邊 */
  readonly side = input<TooltipSide>('top');
  /** 停留多久出現（ms，預設 500） */
  readonly delay = input(TOOLTIP_DELAY);
  /** 一開始就顯示（展示、截圖用） */
  readonly defaultOpen = input(false, { transform: booleanAttribute });

  protected readonly open = signal(false);
  private readonly now = signal(false);
  private readonly below = signal(false);
  protected readonly dx = signal(0);
  private auto = false;   // 由操作打開才自動換邊；defaultOpen 照 side
  protected readonly ctl = new TooltipControl((o, n) => { this.auto = true; this.open.set(o); this.now.set(n); });
  protected readonly id = tooltipId();
  protected cls() { return tooltipClass(this.open(), this.now(), this.below()); }
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tip = viewChild.required<ElementRef<HTMLElement>>('tip');

  constructor() {
    effect(() => { this.ctl.delay = this.delay(); });
    afterNextRender(() => tooltipTrigger(this.host.nativeElement, this.id));
    afterRenderEffect(() => {
      const open = this.open(), side = this.side();
      const t = tooltipTrigger(this.host.nativeElement, this.id), tip = this.tip().nativeElement;
      if (!this.auto) { this.below.set(side === 'bottom'); this.dx.set(0); return; }
      if (!open || !t) return;
      const p = tooltipPlace(t.getBoundingClientRect(), tip.offsetWidth, tip.offsetHeight, side);
      this.below.set(p.below); this.dx.set(p.dx);
    });
  }

  ngOnInit() { if (this.defaultOpen()) { this.ctl.open = true; this.open.set(true); } }
  ngOnDestroy() { this.ctl.dispose(); }
}
