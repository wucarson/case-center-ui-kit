import { Component, ElementRef, afterNextRender, effect, inject, input, type OnDestroy } from '@angular/core';
import { mountErrorArt, type ErrorArt as ErrorArtApi } from '@wucarson/amoebic-core/error-art';

/**
 * 錯誤頁主視覺：光點聚成狀態碼或圖示，換 code 時炸散再重組。純裝飾（aria-hidden）。規則在 core/error-art.ts。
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
  private readonly host = inject(ElementRef<HTMLElement>);
  private art: ErrorArtApi | null = null;

  constructor() {
    afterNextRender(() => { this.art = mountErrorArt(this.host.nativeElement, { code: this.code() }); });
    effect(() => { const c = this.code(); this.art?.show(c); });
  }

  ngOnDestroy() { this.art?.destroy(); this.art = null; }
}
