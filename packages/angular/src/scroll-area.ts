import { Component, DestroyRef, ElementRef, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { NO_EDGES, scrollAreaClass, scrollAreaStyle, scrollViewClass, watchScrollEdges, type ScrollDirection } from '@wucarson/amoebic-core/scroll';

/**
 * 捲動區：原生捲動，還有內容的那一端淡出；內容超出才可用鍵盤聚焦。規則在 core/scroll.ts。
 *   <div ccScrollArea label="即時告警" [height]="240">…清單…</div>
 */
@Component({
  selector: '[ccScrollArea]',
  host: { '[class]': 'cls()', '[style.--scra-h]': 'maxH()' },
  template: `<div #view [class]="viewCls()" role="region" [attr.tabindex]="edges().over ? 0 : null" [attr.aria-label]="label()"><ng-content /></div>`,
})
export class ScrollArea {
  /** 區域名稱（讀屏），例：即時告警 */
  readonly label = input.required<string>();
  /** 最大高度（數字＝px）；內容超過才捲動 */
  readonly height = input<number | string>();
  readonly direction = input<ScrollDirection>('vertical');
  private readonly view = viewChild.required<ElementRef<HTMLElement>>('view');
  protected readonly edges = signal(NO_EDGES);
  protected readonly cls = computed(() => scrollAreaClass(this.direction()));
  protected readonly viewCls = computed(() => scrollViewClass(this.edges()));
  protected readonly maxH = computed(() => scrollAreaStyle(this.height())['--scra-h'] ?? null);
  constructor() {
    let off: (() => void) | undefined;
    effect(() => { const dir = this.direction(); off?.(); off = watchScrollEdges(this.view().nativeElement, dir, (e) => this.edges.set(e)); });
    inject(DestroyRef).onDestroy(() => off?.());
  }
}
