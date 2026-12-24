import { booleanAttribute, Component, computed, ElementRef, inject, input } from '@angular/core';
import type { IconName } from '@wucarson/amoebic-core/icons';
import { labelClass, truncTitle, type LabelTone } from '@wucarson/amoebic-core/label';
import { Icon } from './icon';

export type { LabelTone };

/**
 * 標籤：分類、類型、數量；預設中性，不帶狀態意義。規則在 core/label.ts。
 *   <span ccLabel icon="tag" [count]="12">前端</span>
 */
@Component({
  selector: 'span[ccLabel]',
  imports: [Icon],
  host: { '[class]': 'cls()', '[style.max-width.px]': 'maxWidth() ?? null', '(pointerenter)': 'title()' },
  template: `@if (icon(); as n) {<svg [ccIcon]="n"></svg>}<span><ng-content /></span>@if (count() != null) {<b>{{ count() }}</b>}`,
})
export class Label {
  readonly tone = input<LabelTone>('neutral');
  readonly variant = input<'soft' | 'outline'>('soft');
  readonly size = input<'md' | 'sm'>('md');
  /** 全圓角 */
  readonly pill = input(false, { transform: booleanAttribute });
  readonly icon = input<IconName>();
  /** 後面的數量 */
  readonly count = input<number | string>();
  /** 最大寬度（px）；超過以省略號截斷，滑過看完整文字 */
  readonly maxWidth = input<number>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly cls = computed(() => labelClass({ tone: this.tone(), variant: this.variant(), size: this.size(), pill: this.pill() }));
  protected title() { truncTitle(this.host.nativeElement); }
}
