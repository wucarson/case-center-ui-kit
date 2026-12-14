import { booleanAttribute, Component, computed, input } from '@angular/core';
import { kbdClass, shortcutKeys } from '@wucarson/amoebic-core/kbd';

/**
 * 按鍵：一個按鍵一個 kbd；mod：Mac ⌘、其他 Ctrl。規則在 core/kbd.ts。
 *   <span ccKbd keys="mod+K"></span>
 */
@Component({
  selector: '[ccKbd]',
  host: { class: 'kbds' },
  template: `@for (k of list(); track $index) {<kbd [class]="cls($index)">{{ k }}</kbd>}`,
})
export class Kbd {
  /** 例：'mod+K' */
  readonly keys = input.required<string>();
  /** 凸起樣式（教學用） */
  readonly raised = input(false, { transform: booleanAttribute });
  /** 強制用 Mac 符號（預設依系統） */
  readonly mac = input<boolean>();
  /** 第幾個鍵按下中（教學動畫用） */
  readonly pressed = input<number>();
  protected readonly list = computed(() => shortcutKeys(this.keys(), this.mac()));
  protected cls(i: number) { return kbdClass(this.raised(), this.pressed() === i); }
}
