import { Component, DestroyRef, ElementRef, afterRenderEffect, computed, effect, inject, input, model, output, signal, viewChild } from '@angular/core';
import { focusNth } from '@wucarson/amoebic-core/choice';
import { onOutsidePointer } from '@wucarson/amoebic-core/dom';
import { focusFirstMenuItem, type MenuItem } from '@wucarson/amoebic-core/menu';
import {
  TABS_MORE, detailTabAriaLabel, detailTabClass, detailTabSeparator, focusSelectedTab, isTabsMoreOpenKey, tabClass, tabSeparators, tabsMoreItems, tabsMoreLabel, tabsNext, tabsRootClass, watchTabs,
  type TabsFit,
} from '@wucarson/amoebic-core/tabs';
import type { FillIconName } from '@wucarson/amoebic-core/icons';
import { Icon } from './icon';
import { MenuPanel } from './menu';

/** 盯著頁籤列的寬度，回傳哪些放不下（全部放得下是 null） */
function tabsFit(input: () => { sel: number; starts: boolean[] }, deps: () => unknown) {
  const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const fit = signal<TabsFit | null>(null);
  let w: ReturnType<typeof watchTabs> | null = null;
  afterRenderEffect(() => { input(); deps(); fit(); w ??= watchTabs(el, input, (f) => fit.set(f)); w.update(); });
  inject(DestroyRef).onDestroy(() => w?.stop());
  return fit;
}

/** 「更多」：收起放不下的頁籤（內部使用） */
@Component({
  selector: '[ccTabsMore]',
  imports: [Icon, MenuPanel],
  host: { class: 'tab-more' },
  template: `<span #btn [class]="cls() + ' more'" role="tab" aria-selected="false" aria-haspopup="menu" [attr.aria-expanded]="open()" [attr.aria-label]="label()" [attr.tabindex]="tab()" (click)="open.set(!open())" (keydown)="onKey($event)">{{ word }}<b>{{ count() }}</b><svg ccIcon="chevronDown"></svg></span>@if (open()) {<div ccMenuPanel [items]="items()" [attr.aria-label]="label()" (close)="close()"></div>}`,
})
export class TabsMore {
  readonly cls = input.required<string>();
  readonly items = input.required<MenuItem[]>();
  readonly count = input.required<number>();
  readonly tab = input<0 | -1>(-1);
  /** 選單以外的鍵（左右鍵、Home／End） */
  readonly key = output<KeyboardEvent>();

  protected readonly word = TABS_MORE;
  protected readonly open = signal(false);
  protected readonly label = computed(() => tabsMoreLabel(this.count()));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly btn = viewChild.required<ElementRef<HTMLElement>>('btn');

  constructor() {
    effect((onCleanup) => {
      if (!this.open()) return;
      const root = this.host.nativeElement;
      const off = onOutsidePointer(root, () => this.open.set(false));
      const raf = requestAnimationFrame(() => focusFirstMenuItem(root));
      onCleanup(() => { off(); cancelAnimationFrame(raf); });
    });
  }

  protected onKey(e: KeyboardEvent) {
    if (!isTabsMoreOpenKey(e.key)) { this.key.emit(e); return; }
    e.preventDefault();
    this.open.set(true);
  }
  protected close() { this.open.set(false); this.btn().nativeElement.focus(); }
}

export interface TabItem {
  key: string;
  label: string;
  /** 數量：有意義才給（「全部」通常不給） */
  count?: number;
}

/**
 * 頁籤：同一頁內切換平行內容，可帶數量。左右鍵切換、Home／End 跳頭尾；放不下的收進「更多」。
 *   <div ccTabs [tabs]="tabs" [(value)]="filter" aria-label="篩選"></div>
 */
@Component({
  selector: '[ccTabs]',
  imports: [TabsMore],
  host: { class: 'tabs', '[class]': 'rootCls()', role: 'tablist' },
  template: `@for (t of tabs(); track t.key) {@let on = t.key === value();<span [class]="tabCls(on, out($index))" role="tab" [attr.aria-selected]="on" [attr.tabindex]="on ? 0 : -1" (click)="value.set(t.key)" (keydown)="onKey($event, $index)">{{ t.label }}@if (t.count != null) {<b>{{ t.count }}</b>}</span>}@if (fit(); as f) {<span ccTabsMore cls="tab" [items]="moreItems()" [count]="f.hidden.length" [tab]="sel() < 0 ? 0 : -1" (key)="onKey($event, tabs().length)"></span>}`,
})
export class Tabs {
  readonly tabs = input.required<TabItem[]>();
  /** 選中的 key */
  readonly value = model.required<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly tabCls = tabClass;
  protected readonly sel = computed(() => this.tabs().findIndex((t) => t.key === this.value()));
  private readonly starts = computed(() => this.tabs().map(() => false));
  protected readonly fit = tabsFit(() => ({ sel: this.sel(), starts: this.starts() }), () => this.tabs());
  protected readonly rootCls = computed(() => tabsRootClass(this.fit()));
  protected readonly moreItems = computed(() => { const f = this.fit(); return f ? tabsMoreItems(this.tabs(), f, this.starts(), (k) => { this.value.set(k); focusSelectedTab(this.host.nativeElement); }) : []; });
  protected out(i: number) { return !!this.fit()?.hidden.includes(i); }
  protected onKey(e: KeyboardEvent, i: number) {
    const n = this.tabs().length, j = tabsNext(e.key, i, n, this.fit());
    if (j < 0) return;
    e.preventDefault();
    if (j < n) this.value.set(this.tabs()[j].key);
    focusNth(this.host.nativeElement, '[role="tab"]', j);
  }
}

export interface DetailTabItem {
  key: string;
  label: string;
  /** 線條＋填滿兩版都有的圖示（選中時換填滿） */
  icon: FillIconName;
  /** 數量；null／省略就不顯示 */
  count?: number | null;
  /** 數量的意思不明顯時給讀屏念的說法，例：「3 件未結」 */
  srCount?: string;
}

/**
 * 詳情頁籤：圖示＋名稱＋數量，選中時淡主色底、圖示填滿。左右鍵切換、Home／End 跳頭尾；放不下的收進「更多」。
 *   <div ccDetailTabs [tabs]="tabs" [(value)]="section" label="專案內容"></div>
 */
@Component({
  selector: '[ccDetailTabs]',
  imports: [Icon, TabsMore],
  host: { class: 'dt', '[class]': 'rootCls()', role: 'tablist', '[attr.aria-label]': 'label() ?? null' },
  template: `@for (t of tabs(); track t.key) {@if (sep($index)) {<i class="sep" aria-hidden="true"></i>}@let on = t.key === value();<span [class]="tabCls(on, out($index))" role="tab" [attr.aria-selected]="on" [attr.aria-label]="ariaLabel(t)" [attr.tabindex]="on ? 0 : -1" (click)="value.set(t.key)" (keydown)="onKey($event, $index)"><svg [ccIcon]="t.icon" class="ln"></svg><svg [ccIcon]="t.icon" [fill]="true"></svg>{{ t.label }}@if (t.count != null) {<b>{{ t.count }}</b>}</span>}@if (fit(); as f) {<span ccTabsMore cls="dtab" [items]="moreItems()" [count]="f.hidden.length" [tab]="sel() < 0 ? 0 : -1" (key)="onKey($event, tabs().length)"></span>}`,
})
export class DetailTabs {
  readonly tabs = input.required<DetailTabItem[]>();
  readonly value = model.required<string>();
  /** 從這幾個 key 開始新的一組，前面畫分隔線 */
  readonly groupStarts = input<string[]>([]);
  /** 讀屏名稱，例：「專案內容」 */
  readonly label = input<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly tabCls = detailTabClass;
  protected readonly sel = computed(() => this.tabs().findIndex((t) => t.key === this.value()));
  private readonly starts = computed(() => this.tabs().map((t, i) => detailTabSeparator(i, t.key, this.groupStarts())));
  protected readonly fit = tabsFit(() => ({ sel: this.sel(), starts: this.starts() }), () => this.tabs());
  protected readonly rootCls = computed(() => tabsRootClass(this.fit()));
  protected readonly moreItems = computed(() => { const f = this.fit(); return f ? tabsMoreItems(this.tabs(), f, this.starts(), (k) => { this.value.set(k); focusSelectedTab(this.host.nativeElement); }) : []; });
  protected out(i: number) { return !!this.fit()?.hidden.includes(i); }
  private readonly seps = computed(() => { const l = this.fit()?.shown ?? this.tabs().map((_, i) => i), s = tabSeparators(l, this.starts()); return new Set(l.filter((_, k) => s[k])); });
  protected readonly ariaLabel = detailTabAriaLabel;
  protected sep(i: number) { return this.seps().has(i); }
  protected onKey(e: KeyboardEvent, i: number) {
    const n = this.tabs().length, j = tabsNext(e.key, i, n, this.fit());
    if (j < 0) return;
    e.preventDefault();
    if (j < n) this.value.set(this.tabs()[j].key);
    focusNth(this.host.nativeElement, '[role="tab"]', j);
  }
}
