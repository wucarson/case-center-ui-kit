import { Component, computed, input, model } from '@angular/core';
import { fracVar, rangeClamp, sliderFrac, sliderText } from '@wucarson/amoebic-core/slider';

/**
 * 滑桿：拖曳調整數值；位置比精確數字重要時用。原生 range（方向鍵、Home／End 內建）。規則在 core/slider.ts。
 *   <label ccSlider label="透明度" [(value)]="opacity" [step]="5" [format]="pct"></label>
 */
@Component({
  selector: '[ccSlider]',
  host: { class: 'sld-w' },
  template: `<span>{{ label() }}</span>@if (showValue()) {<b>{{ text() }}</b>}<input class="sld" type="range" [min]="min()" [max]="max()" [step]="step()" [value]="value()" [disabled]="disabled()" [attr.aria-label]="label()" [attr.aria-valuetext]="format() ? text() : null" [style.--v]="fill()" (input)="value.set(+$any($event.target).value)">`,
})
export class Slider {
  readonly label = input.required<string>();
  readonly value = model(0);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  /** 數值顯示格式，例：(v) => v + '%'；也用在報讀 */
  readonly format = input<(v: number) => string>();
  /** 標籤右邊顯示數值（預設 true） */
  readonly showValue = input(true);
  readonly disabled = input(false);
  protected readonly text = computed(() => sliderText(this.value(), this.format()));
  protected readonly fill = computed(() => fracVar(sliderFrac(this.value(), this.min(), this.max())));
}

/**
 * 區間滑桿：兩個圓點選一段範圍（例：價格）；兩點至少差 gap（預設一個 step）。
 *   <div ccRangeSlider label="價格" [(value)]="price" [max]="500" [step]="10" [format]="money"></div>
 */
@Component({
  selector: '[ccRangeSlider]',
  host: { class: 'sld-w', role: 'group', '[attr.aria-label]': 'label() + "區間"' },
  template: `<span>{{ label() }}</span>@if (showValue()) {<b>{{ txt(value()[0]) }} – {{ txt(value()[1]) }}</b>}<div [class]="disabled() ? 'rng dis' : 'rng'" [style.--a]="frac(value()[0])" [style.--b]="frac(value()[1])">@for (i of pair; track i) {<input class="sld" type="range" [min]="min()" [max]="max()" [step]="step()" [value]="value()[i]" [disabled]="disabled()" [attr.aria-label]="names()[i]" [attr.aria-valuetext]="txt(value()[i])" (input)="set(i, $event)">}</div>`,
})
export class RangeSlider {
  readonly label = input.required<string>();
  readonly value = model<[number, number]>([0, 100]);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  /** 兩點至少差多少（預設一個 step） */
  readonly gap = input<number>();
  /** 兩點的報讀名稱（預設「最低○○」「最高○○」） */
  readonly nameList = input<[string, string]>(undefined, { alias: 'names' });
  readonly format = input<(v: number) => string>();
  readonly showValue = input(true);
  readonly disabled = input(false);
  protected readonly pair = [0, 1] as const;
  protected readonly names = computed(() => this.nameList() ?? [`最低${this.label()}`, `最高${this.label()}`]);
  protected txt(v: number) { return sliderText(v, this.format()); }
  protected frac(v: number) { return fracVar(sliderFrac(v, this.min(), this.max())); }
  protected set(which: 0 | 1, e: Event) {
    const el = e.target as HTMLInputElement;
    const next = rangeClamp(+el.value, which, this.value(), this.gap() ?? this.step());
    el.value = String(next[which]);
    this.value.set(next);
  }
}
