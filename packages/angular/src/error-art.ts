import { Component, ElementRef, afterNextRender, effect, inject, input, type OnDestroy } from '@angular/core';
import { mountErrorArt, type ErrorArt as ErrorArtApi } from '@wucarson/amoebic-core/error-art';

/**
 * 錯誤頁主視覺：霓虹燈管彎成狀態碼或圖示，游標靠近變亮，換 code 時舊字熄滅、新字點亮。純裝飾（aria-hidden）。規則在 core/error-art.ts。
 *   <div ccErrorArt [code]="'404'"><p class="ly-error-code">404</p></div>
 * 裡面放不支援 WebGL 時顯示的文字狀態碼或圖示。
 */
@Component({
  selector: '[ccErrorArt]',
  host: { class: 'ly-error-art', 'aria-hidden': 'true' },
  template: `<ng-content />`,
})
export class ErrorArt implements OnDestroy {
  /** 狀態碼（'404'）或圖示情況（'401'、'maintenance'、'offline'、'browser'） */
  readonly code = input.required<string>();
  /** 點燈管會閃、裂、破（預設 true）；false＝點了沒有反應 */
  readonly breakable = input(true);
  private readonly host = inject(ElementRef<HTMLElement>);
  private art: ErrorArtApi | null = null;

  constructor() {
    afterNextRender(() => { this.art = mountErrorArt(this.host.nativeElement, { code: this.code(), breakable: this.breakable() }); });
    effect(() => { const c = this.code(); this.art?.show(c); });
  }

  ngOnDestroy() { this.art?.destroy(); this.art = null; }
}
