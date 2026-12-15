import { Component, ElementRef, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { CRUMB_NAV_LABEL, crumbEntries, crumbMoreLabel, type Crumb } from '@wucarson/amoebic-core/breadcrumb';
import { Icon } from './icon';

export type { Crumb };

/**
 * 麵包屑：目前頁面在第幾層；最後一項是目前頁面（不用給 href）。超過 max 層時中間收成「…」選單。規則在 core/breadcrumb.ts。
 *   <nav ccBreadcrumb [items]="crumbs"></nav>
 */
@Component({
  selector: '[ccBreadcrumb]',
  imports: [Icon],
  host: { '[attr.aria-label]': 'label()' },
  template: `<ol #ol [class]="open() ? 'bc open' : 'bc'" (keydown)="onKey($event)">@for (e of entries(); track $index) {@switch (e.kind) {@case ('more') {<li><button #more class="bc-more" type="button" [attr.aria-label]="moreLabel(e)" [attr.aria-expanded]="open()" aria-haspopup="true" (click)="open.set(!open())"><svg ccIcon="dots"></svg></button><ul class="bc-m">@for (c of moreItems(e); track $index) {<li><a [attr.href]="c.href ?? null" (click)="navigate.emit({ item: c, event: $event })">{{ c.label }}</a></li>}</ul></li>} @case ('current') {<li><span aria-current="page">{{ item(e).label }}</span></li>} @default {<li [class.up]="isUp(e)"><a [attr.href]="item(e).href ?? null" (click)="navigate.emit({ item: item(e), event: $event })">{{ item(e).label }}</a></li>}}}</ol>`,
})
export class Breadcrumb {
  readonly items = input.required<Crumb[]>();
  /** 超過幾層時把中間收成「…」選單（預設 4，最少 3） */
  readonly max = input(4);
  /** nav 的名稱（預設「位置」） */
  readonly label = input(CRUMB_NAV_LABEL);
  /** 一開始打開「…」選單（展示、截圖用） */
  readonly defaultOpen = input(false);
  /** 點連結時（單頁應用自己換頁：呼叫 event.preventDefault()） */
  readonly navigate = output<{ item: Crumb; event: MouseEvent }>();

  protected readonly open = signal(false);
  protected readonly entries = computed(() => crumbEntries(this.items(), this.max()));
  private readonly ol = viewChild<ElementRef<HTMLOListElement>>('ol');
  private readonly more = viewChild<ElementRef<HTMLButtonElement>>('more');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    let first = true;
    effect(() => { const d = this.defaultOpen(); if (first) { first = false; this.open.set(d); } });
    effect((onCleanup) => {
      if (!this.open()) return;
      const down = (e: PointerEvent) => { if (!this.ol()?.nativeElement.contains(e.target as Node)) this.open.set(false); };
      document.addEventListener('pointerdown', down);
      onCleanup(() => document.removeEventListener('pointerdown', down));
    });
  }
  protected moreLabel(e: ReturnType<typeof crumbEntries>[number]) { return e.kind === 'more' ? crumbMoreLabel(e.items.length) : ''; }
  protected moreItems(e: ReturnType<typeof crumbEntries>[number]) { return e.kind === 'more' ? e.items : []; }
  protected item(e: ReturnType<typeof crumbEntries>[number]): Crumb { return e.kind === 'more' ? { label: '' } : e.item; }
  protected isUp(e: ReturnType<typeof crumbEntries>[number]) { return e.kind === 'link' && e.up; }
  protected onKey(e: KeyboardEvent) { if (e.key === 'Escape' && this.open()) { e.stopPropagation(); this.open.set(false); this.more()?.nativeElement.focus(); } }
}
