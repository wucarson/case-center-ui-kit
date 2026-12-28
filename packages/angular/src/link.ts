import { booleanAttribute, Component, computed, effect, ElementRef, inject, input, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { LINK_EXTERNAL, LINK_EXTERNAL_TEXT, linkClass } from '@wucarson/amoebic-core/link';
import { SvgPath } from './icon';

/**
 * 文字連結：文章內有底線，清單、頁尾用低調版。換頁用 a、動作用 button；可和 routerLink 一起用。規則在 core/link.ts。
 *   <a ccLink href="/docs/shutdown">停機作業流程</a>
 *   <button ccLink (click)="undo()">復原</button>
 */
@Component({
  selector: 'a[ccLink], button[ccLink]',
  imports: [SvgPath],
  host: { '[class]': 'cls()', '[attr.type]': "button ? 'button' : null", '[attr.disabled]': "button && disabled() ? '' : null", '[attr.role]': "!button && disabled() ? 'link' : null", '[attr.aria-disabled]': "!button && disabled() ? 'true' : null", '[attr.target]': "external() ? '_blank' : null", '[attr.rel]': "external() ? 'noopener' : null" },
  template: `<ng-content />@if (external()) {<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="icon"></svg><span class="sr-t">{{ text }}</span>}`,
})
export class Link {
  readonly href = input<string>();
  /** 平時沒有底線：只用在清單、頁尾 */
  readonly quiet = input(false, { transform: booleanAttribute });
  /** 另開分頁：自動加箭頭與讀屏文字 */
  readonly external = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly button = this.el.tagName === 'BUTTON';
  protected readonly cls = computed(() => linkClass({ quiet: this.quiet() }));
  protected readonly icon = LINK_EXTERNAL;
  protected readonly text = LINK_EXTERNAL_TEXT;
  constructor() {
    const safe = inject(DomSanitizer);
    // 有給 href 才處理，沒給時（例：用 routerLink）不動它
    effect(() => { const h = this.href(); if (h === undefined || this.button) return; if (this.disabled()) this.el.removeAttribute('href'); else this.el.setAttribute('href', safe.sanitize(SecurityContext.URL, h) ?? ''); });
  }
}
