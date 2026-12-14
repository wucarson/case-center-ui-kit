import { Component, computed, input } from '@angular/core';
import { ODO_DIGITS, odometerParts, odometerShape } from '@wucarson/amoebic-core/odometer';

/**
 * 跳動數字：數字更新時每位數滾到新值（個位先動）；位數結構改變時直接換。規則在 core/odometer.ts。
 *   <span ccOdometer [value]="count"></span>
 */
@Component({
  selector: '[ccOdometer]',
  host: { class: 'odo' },
  template: `<span class="odo-v sr-t">{{ text() }}</span>@for (f of frame(); track f) {<span class="odo-f" aria-hidden="true">@for (p of parts(); track $index) {@if (p.digit) {<span class="odo-d" [style.--d]="p.d" [style.--i]="p.i"><span>@for (k of digits; track k) {<i>{{ k }}</i>}</span></span>} @else {<span class="odo-s">{{ p.ch }}</span>}}</span>}`,
})
export class Odometer {
  readonly value = input.required<number | string>();
  /** 數字轉文字（預設千分位） */
  readonly format = input<(v: number) => string>((v) => v.toLocaleString('en-US'));
  protected readonly text = computed(() => { const v = this.value(); return typeof v === 'number' ? this.format()(v) : v; });
  protected readonly parts = computed(() => odometerParts(this.text()));
  // 位數結構改變時重建（不滾）
  protected readonly frame = computed(() => [odometerShape(this.text())]);
  protected readonly digits = ODO_DIGITS;
}
