import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, Injector, input, model, signal, viewChild } from '@angular/core';
import { collapsedHeight, EXPAND_LESS, EXPAND_MORE, expandClass, expandStyle, slideHeight, watchOver } from '@wucarson/amoebic-core/expand';
import { Icon } from './icon';

let seq = 0;

/**
 * 展開全文：長文字先顯示幾行，超過才出現按鈕。規則在 core/expand.ts。
 *   <div ccExpand [lines]="3">{{ site.note }}</div>
 */
@Component({
  selector: '[ccExpand]',
  imports: [Icon],
  host: { '[class]': 'cls()', '[style.--xpd-n]': 'n()' },
  template: `<div #c class="xpd-c" [id]="id"><ng-content /></div><button type="button" class="xpd-b" [attr.aria-expanded]="open()" [attr.aria-controls]="id" (click)="open.set(!open())"><span>{{ open() ? lessText() : moreText() }}</span><svg ccIcon="chevronDown"></svg></button>`,
})
export class Expand {
  /** 先顯示幾行（預設 3） */
  readonly lines = input<number>();
  readonly open = model(false);
  readonly moreText = input(EXPAND_MORE);
  readonly lessText = input(EXPAND_LESS);
  protected readonly id = `cc-xpd-${++seq}`;
  private readonly c = viewChild.required<ElementRef<HTMLElement>>('c');
  // shown：畫面上是否全部顯示（收合動畫跑完才截斷）
  private readonly shown = signal(false);
  private readonly over = signal(false);
  protected readonly cls = computed(() => expandClass({ over: this.over(), open: this.shown() }));
  protected readonly n = computed(() => expandStyle(this.lines())['--xpd-n'] ?? null);
  constructor() {
    const root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, injector = inject(Injector);
    let off: (() => void) | undefined, first = true;
    effect(() => {
      const o = this.open(), el = this.c().nativeElement;
      if (first) { first = false; this.shown.set(o); return; }
      const h = el.getBoundingClientRect().height;
      if (!o) { slideHeight(el, h, collapsedHeight(root, el), () => this.shown.set(false)); return; }
      this.shown.set(true);
      afterNextRender(() => { el.getAnimations?.().forEach((a) => a.cancel()); slideHeight(el, h, el.getBoundingClientRect().height); }, { injector });
    });
    afterNextRender(() => (off = watchOver(root, this.c().nativeElement, (x) => this.over.set(x))));
    inject(DestroyRef).onDestroy(() => off?.());
  }
}
