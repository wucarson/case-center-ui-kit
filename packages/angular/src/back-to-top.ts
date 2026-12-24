import { afterNextRender, Component, computed, DestroyRef, effect, inject, Injector, input, signal } from '@angular/core';
import { scrollToTop, TOP_ICON, TOP_LABEL, toTopClass, watchToTop } from '@wucarson/amoebic-core/totop';
import { SvgPath } from './icon';

/**
 * 返回頂端：捲過一段才浮出，點了平滑捲回。規則在 core/totop.ts。
 *   <button ccBackToTop></button>                     整頁
 *   <button ccBackToTop [target]="list"></button>     捲動區（#list；和捲動區放在同一個 position: relative 的外框裡）
 */
@Component({
  selector: 'button[ccBackToTop]',
  imports: [SvgPath],
  host: { type: 'button', '[class]': 'cls()', '[attr.aria-label]': 'label()', '[attr.tabindex]': 'on() ? null : -1', '[attr.aria-hidden]': 'on() ? null : "true"', '(click)': 'go()' },
  template: `<svg viewBox="0 0 24 24" aria-hidden="true" [ccPath]="icon"></svg>`,
})
export class BackToTop {
  /** 捲動區元素；不給就是整頁 */
  readonly target = input<HTMLElement | null>();
  /** 捲過幾個畫面高（捲動區＝區塊高）才出現；預設整頁 2、捲動區 1 */
  readonly threshold = input<number>();
  /** 強制顯示／隱藏（預設依捲動位置） */
  readonly show = input<boolean>();
  readonly label = input(TOP_LABEL);
  protected readonly icon = TOP_ICON;
  private readonly auto = signal(false);
  protected readonly on = computed(() => this.show() ?? this.auto());
  private readonly inside = computed(() => this.target() !== undefined);
  protected readonly cls = computed(() => toTopClass({ inside: this.inside(), show: this.on() }));
  constructor() {
    const injector = inject(Injector);
    let off: (() => void) | undefined;
    afterNextRender(() => effect(() => { const t = this.target(), n = this.threshold() ?? (this.inside() ? 1 : 2); off?.(); off = watchToTop(t, n, (x) => this.auto.set(x)); }, { injector }));
    inject(DestroyRef).onDestroy(() => off?.());
  }
  protected go() { scrollToTop(this.target()); }
}
