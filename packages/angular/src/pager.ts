import { Component, input, output } from '@angular/core';
import { PAGER_ICON, PAGER_LABEL, pagerName, pagerText, type PagerDirection, type PagerLink } from '@wucarson/amoebic-core/pager';
import { SvgPath } from './icon';

export type { PagerDirection, PagerLink };

/**
 * 上一頁／下一頁：有順序的頁面。規則在 core/pager.ts。
 *   <nav ccPager [prev]="{ href: '/docs/2', title: '建立案場' }" [next]="{ href: '/docs/4', title: '設定告警' }"></nav>
 */
@Component({
  selector: 'nav[ccPager]',
  imports: [SvgPath],
  host: { class: 'pgr', '[attr.aria-label]': 'label()' },
  template: `<div class="pgr-l">@if (prev(); as l) {<a class="pgr-a" rel="prev" [attr.href]="l.href" [attr.aria-label]="name('prev', l)" (click)="navigate.emit({ direction: 'prev', event: $event })"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="icon.prev"></svg><b>{{ text('prev', l) }}</b></a>}@if (next(); as l) {<a class="pgr-a next" rel="next" [attr.href]="l.href" [attr.aria-label]="name('next', l)" (click)="navigate.emit({ direction: 'next', event: $event })"><b>{{ text('next', l) }}</b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="icon.next"></svg></a>}</div>`,
})
export class Pager {
  /** 沒有上一頁就不給 */
  readonly prev = input<PagerLink | null>();
  readonly next = input<PagerLink | null>();
  /** nav 的名稱 */
  readonly label = input(PAGER_LABEL);
  /** 點連結時（單頁應用自己換頁：呼叫 event.preventDefault()） */
  readonly navigate = output<{ direction: PagerDirection; event: MouseEvent }>();
  protected readonly text = pagerText;
  protected readonly name = pagerName;
  protected readonly icon = PAGER_ICON;
}
