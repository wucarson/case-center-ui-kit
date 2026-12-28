import { afterNextRender, afterRenderEffect, booleanAttribute, Component, DestroyRef, ElementRef, inject, input, model } from '@angular/core';
import { TOC_LABEL, TocSpy, tocIds, type TocItem } from '@wucarson/amoebic-core/toc';

export type { TocItem };

/**
 * 本頁目錄：捲動時標出目前段落，點了捲到那一段。規則在 core/toc.ts。
 *   <nav ccToc [items]="[{ id: 'basic', title: '基本資料' }]"></nav>
 */
@Component({
  selector: 'nav[ccToc]',
  host: { class: 'toc', '[attr.aria-label]': 'label()' },
  template: `@if (showLabel()) {<p class="toc-t">{{ label() }}</p>}<div class="toc-l"><i class="toc-i" aria-hidden="true"></i><ol>@for (i of items(); track i.id) {<li><a [attr.href]="'#' + i.id" [class.on]="i.id === active()" [attr.aria-current]="i.id === active() ? 'location' : null" (click)="go($event, i.id)">{{ i.title }}</a>@if (i.children?.length) {<ol>@for (c of i.children; track c.id) {<li><a [attr.href]="'#' + c.id" [class.on]="c.id === active()" [attr.aria-current]="c.id === active() ? 'location' : null" (click)="go($event, c.id)">{{ c.title }}</a></li>}</ol>}</li>}</ol></div>`,
})
export class Toc {
  /** id＝段落標題的 id；children 最多一層 */
  readonly items = input.required<TocItem[]>();
  /** 標題與 nav 名稱 */
  readonly label = input(TOC_LABEL);
  /** 顯示標題（false：只當讀屏名稱） */
  readonly showLabel = input(true, { transform: booleanAttribute });
  /** 目前段落的 id；捲動時自動更新 */
  readonly active = model<string>();
  private spy?: TocSpy;
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => { this.spy = new TocSpy(el, () => tocIds(this.items()), (id) => { if (id !== this.active()) this.active.set(id); }); this.spy.mark(); });
    afterRenderEffect(() => { this.active(); this.items(); this.spy?.mark(); });
    inject(DestroyRef).onDestroy(() => this.spy?.destroy());
  }
  protected go(e: MouseEvent, id: string) { this.spy?.go(e, id); }
}
