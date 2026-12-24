import { booleanAttribute, Component, computed, input } from '@angular/core';
import { dividerClass } from '@wucarson/amoebic-core/divider';

/**
 * 分隔線：先用間距分組，不夠才用線。
 *   <hr ccDivider>
 *   <i ccDivider vertical></i>          直向（純裝飾，讀屏略過）
 *   <p ccDivider label="或"></p>        帶文字
 */
@Component({
  selector: 'hr[ccDivider], i[ccDivider], p[ccDivider]',
  host: { '[class]': 'cls()', '[attr.role]': 'label() ? "separator" : null', '[attr.aria-hidden]': 'vertical() ? "true" : null' },
  template: `{{ label() }}`,
})
export class Divider {
  readonly vertical = input(false, { transform: booleanAttribute });
  /** 線中間的文字，例：或 */
  readonly label = input<string>();
  protected readonly cls = computed(() => dividerClass({ vertical: this.vertical(), label: this.label() }));
}
