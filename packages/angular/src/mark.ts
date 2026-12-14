import { booleanAttribute, Component, computed, input } from '@angular/core';
import { highlightParts, markClass, type MarkTone } from '@wucarson/amoebic-core/mark';

export type { MarkTone };

/**
 * 標記：原生 mark；current＝多筆中目前這筆（實色）。規則在 core/mark.ts。
 *   <mark ccMark tone="brand">會員續約率</mark>
 */
@Component({
  selector: 'mark[ccMark]',
  host: { '[class]': 'cls()', '[attr.aria-current]': 'current() ? "true" : null' },
  template: `<ng-content />`,
})
export class Mark {
  readonly tone = input<MarkTone>('default');
  readonly current = input(false, { transform: booleanAttribute });
  protected readonly cls = computed(() => markClass(this.tone()));
}

/**
 * 把 text 裡符合 query 的字包成 mark（不分大小寫）；current＝第幾個符合的是目前這筆。
 *   <span ccHighlight text="官網改版第二期" query="官網"></span>
 */
@Component({
  selector: '[ccHighlight]',
  template: `@for (p of parts(); track $index) {@if (p.match) {<mark [class]="cls()" [attr.aria-current]="p.n === current() ? 'true' : null">{{ p.text }}</mark>} @else {{{ p.text }}}}`,
})
export class Highlight {
  readonly text = input.required<string>();
  readonly query = input<string>();
  readonly tone = input<MarkTone>('default');
  readonly current = input<number>();
  protected readonly parts = computed(() => highlightParts(this.text(), this.query()));
  protected readonly cls = computed(() => markClass(this.tone()));
}
