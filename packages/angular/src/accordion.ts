import { Component, input } from '@angular/core';
import { accordionBlock, accordionItemClass, accordionName, type AccordionItem } from '@wucarson/amoebic-core/accordion';
import { Icon } from './icon';

export type { AccordionItem };

/**
 * 摺疊面板：原生 details／summary（Enter、Space 開合，頁內搜尋自動展開）。規則在 core/accordion.ts。
 *   <div ccAccordion single [items]="faq"></div>
 */
@Component({
  selector: '[ccAccordion]',
  imports: [Icon],
  host: { class: 'acc' },
  template: `@for (it of items(); track $index) {<details [class]="itemCls(it)" [attr.name]="single() ? name : null" [open]="!!it.open && !it.disabled"><summary class="acc-h" [attr.aria-disabled]="it.disabled || null" [attr.tabindex]="it.disabled ? -1 : null" (click)="block($event, it.disabled)">@switch (level()) {@case (2) {<h2>{{ it.title }}</h2>} @case (3) {<h3>{{ it.title }}</h3>} @case (4) {<h4>{{ it.title }}</h4>} @default {{{ it.title }}}}<svg ccIcon="chevronDown"></svg></summary><div class="acc-c">{{ it.content }}</div></details>}`,
})
export class Accordion {
  readonly items = input.required<AccordionItem[]>();
  /** 一次只開一列 */
  readonly single = input(false, { transform: (v: boolean | '') => v === '' || v });
  /** 標題包成 h2～h4（頁面大綱需要時） */
  readonly level = input<2 | 3 | 4>();
  protected readonly name = accordionName();
  protected readonly itemCls = (it: AccordionItem) => accordionItemClass(it.disabled);
  protected readonly block = accordionBlock;
}
