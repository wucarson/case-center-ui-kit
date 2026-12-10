import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import {
  barClass, barKey, barLabel, barMax, barPeak, barStyle, barTitle, chartId, fmtNum, legendStyle, lineGeometry, lineIndexAt, lineKey, lineLabel, lineMax,
  lineTipPos, lineTipValue, pieGradient, pieLabel, pieSlices, pieSliceStyle, pieTotal, stackBarStyle, stackLabel, stackMax, stackSegStyle, stackTotals,
  type ChartItem, type ChartSeries, type LineSeries, type PieItem, type PieSlice,
} from '@wucarson/amoebic-core/chart';
import { SvgPath } from './icon';

export type { ChartItem, ChartSeries, LineSeries, PieItem };

/** { '--c': 'x' } → '--c: x'（CSS 變數用 attr.style 綁，各版本行為一致） */
const css = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => k + ': ' + v).join('; ');

/**
 * 長條圖：比較各類別的數量，最高的一根用主色；滑過顯示數值。
 *   <div ccBarChart label="本週完成件數" [items]="items" unit="件"></div>
 */
@Component({
  selector: '[ccBarChart]',
  host: { class: 'chart' },
  template: `<div class="bars" role="img" [attr.aria-label]="aria()">@for (x of items(); track x.label; let k = $index) {<div [class]="cls(k === peak())" [attr.style]="key(k)" [attr.title]="title(x)"><div><i [attr.style]="bar(x.value)"></i></div>{{ x.label }}</div>}</div>`,
})
export class BarChart {
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  readonly label = input.required<string>();
  /** 3–12 個類別 */
  readonly items = input.required<ChartItem[]>();
  /** 數值單位，例：件、小時 */
  readonly unit = input('');
  /** 長條的上限；沒給用最大值 */
  readonly max = input<number>();
  protected readonly peak = computed(() => barPeak(this.items()));
  protected readonly m = computed(() => barMax(this.items(), this.max()));
  protected readonly aria = computed(() => barLabel(this.label(), this.items(), this.unit()));
  protected readonly cls = barClass;
  protected key(k: number) { return css(barKey(k)); }
  protected bar(v: number) { return css(barStyle(v, this.m())); }
  protected title(x: ChartItem) { return barTitle(x, this.unit()); }
}

/**
 * 堆疊圖：同時看總量與各系列組成；滑過圖例只看那個系列。
 *   <div ccStackedChart label="各區告警" [labels]="areas" [series]="series" unit="件"></div>
 */
@Component({
  selector: '[ccStackedChart]',
  host: { class: 'chart' },
  template: `<div class="lg" aria-hidden="true" (mouseleave)="on.set(-1)">@for (s of series(); track s.name; let i = $index) {<span [class.off]="on() >= 0 && on() !== i" (mouseenter)="on.set(i)"><i [attr.style]="dot(i, s.color)"></i>{{ s.name }}</span>}</div><div class="stk" [class.focus]="on() >= 0" role="img" [attr.aria-label]="aria()">@for (l of labels(); track l; let k = $index) {<div class="stk-c" [attr.style]="key(k)"><div class="stk-p"><div class="stk-bar" [attr.style]="bar(k)"><b class="num">{{ num(tot()[k]) }}</b>@for (s of series(); track s.name; let i = $index) {<i [class.on]="on() === i" [attr.style]="seg(s, i, k)"></i>}</div></div><span>{{ l }}</span></div>}</div>`,
})
export class StackedChart {
  readonly label = input.required<string>();
  /** 類別（每根長條一個） */
  readonly labels = input.required<string[]>();
  /** 2–4 個系列（每根長條的分段） */
  readonly series = input.required<ChartSeries[]>();
  readonly unit = input('');
  readonly max = input<number>();
  protected readonly on = signal(-1);
  protected readonly tot = computed(() => stackTotals(this.labels(), this.series()));
  protected readonly m = computed(() => stackMax(this.labels(), this.series(), this.max()));
  protected readonly aria = computed(() => stackLabel(this.label(), this.labels(), this.series(), this.unit()));
  protected readonly num = fmtNum;
  protected key(k: number) { return css(barKey(k)); }
  protected bar(k: number) { return css(stackBarStyle(this.tot()[k], this.m())); }
  protected seg(s: ChartSeries, i: number, k: number) { return css(stackSegStyle(s, i, k)); }
  protected dot(i: number, c?: string) { return css(legendStyle(i, c)); }
}

/**
 * 圓餅圖（環狀）：整體的組成比例，中央顯示總數；滑過或聚焦一段，中央改顯示佔比。
 *   <div ccPieChart label="各類告警" [items]="items" unit="件" totalLabel="告警"></div>
 */
@Component({
  selector: '[ccPieChart]',
  imports: [SvgPath],
  host: { class: 'chart' },
  template: `<div class="pie" [class.focus]="on() >= 0"><div class="pie-c" role="img" [attr.aria-label]="aria()"><svg viewBox="0 0 120 120" aria-hidden="true"><g [ccPath]="defs()"></g>@for (s of slices(); track $index; let k = $index) {<path class="sg" [class.on]="on() === k" [attr.d]="s.d" [attr.fill]="fill(k)" [attr.style]="slice(s, k)" (mouseenter)="on.set(k)" (mouseleave)="on.set(-1)"></path>}</svg><div class="pie-m" aria-hidden="true"><b class="num">{{ center() }}</b><small>{{ on() >= 0 ? items()[on()].label : totalLabel() }}</small></div></div><div class="pie-l">@for (x of items(); track x.label; let k = $index) {<div class="pie-r" [class.on]="on() === k" tabindex="0" (mouseenter)="on.set(k)" (mouseleave)="on.set(-1)" (focus)="on.set(k)" (blur)="on.set(-1)"><i [attr.style]="dot(k)"></i><span>{{ x.label }}</span><b>{{ num(x.value) }}</b><em>{{ slices()[k].pct }}%</em></div>}</div></div>`,
})
export class PieChart {
  readonly label = input.required<string>();
  /** 2–5 個部分 */
  readonly items = input.required<PieItem[]>();
  readonly unit = input('');
  /** 中央總數下方的說明，例：總工時 */
  readonly totalLabel = input('總計');
  protected readonly on = signal(-1);
  private readonly id = chartId('pie');
  protected readonly slices = computed(() => pieSlices(this.items()));
  protected readonly defs = computed(() => `<defs>${this.slices().map((s, k) => pieGradient(this.id, s, k)).join('')}</defs>`);
  protected readonly aria = computed(() => pieLabel(this.label(), this.items(), this.unit()));
  protected readonly center = computed(() => (this.on() >= 0 ? this.slices()[this.on()].pct + '%' : fmtNum(pieTotal(this.items()))));
  protected readonly num = fmtNum;
  protected fill(k: number) { return `url(#${this.id}-${k})`; }
  protected slice(s: PieSlice, k: number) { return css(pieSliceStyle(s, this.on() === k) as Record<string, string>); }
  protected dot(k: number) { return css(legendStyle(k, this.slices()[k].color)); }
}

/**
 * 折線圖：看隨時間的趨勢，可疊一條比較虛線；滑鼠或方向鍵逐點看數值。
 *   <div ccLineChart label="告警趨勢" [labels]="months" [series]="series" unit="件"></div>
 */
@Component({
  selector: '[ccLineChart]',
  imports: [SvgPath],
  host: { class: 'chart', '[attr.style]': 'hostStyle()' },
  template: `@if (series().length > 1) {<div class="lg" aria-hidden="true"><span><i class="ln grd"></i>{{ series()[0].name }}</span><span><i class="ln dsh" style="--c: var(--line-strong)"></i>{{ series()[1].name }}</span></div>}<div #box class="lc" [class.show]="show()" role="img" [attr.aria-label]="aria()" tabindex="0" (mousemove)="move($event)" (mouseleave)="at.set(-1)" (focus)="onFocus()" (blur)="at.set(-1)" (keydown)="key($event)"><svg aria-hidden="true" [attr.viewBox]="w() ? '0 0 ' + w() + ' ' + h() : null" [ccPath]="g().svg"></svg><i class="lc-g" [style.transform]="show() ? 'translateX(' + g().x(at()) + 'px)' : null"></i><i class="lc-d" [style.transform]="show() ? 'translate(' + g().x(at()) + 'px, ' + g().y(main()[at()] ?? 0) + 'px)' : null"></i><div #tip class="lc-t" aria-hidden="true" [style.transform]="show() ? tipAt() : null">@if (at() >= 0) {<span>{{ labels()[at()] }}</span><b class="num">{{ val(main()[at()] ?? 0) }}</b>@if (series()[1]; as c) {<small>{{ c.name }} {{ val(c.values[at()] ?? 0) }}</small>}}</div></div>`,
})
export class LineChart {
  readonly label = input.required<string>();
  /** X 軸標籤（例：月份） */
  readonly labels = input.required<string[]>();
  /** 第一個是主系列（實線＋面積）；第二個是比較用（虛線，例：去年） */
  readonly series = input.required<LineSeries[]>();
  readonly unit = input('');
  readonly max = input<number>();
  /** 圖的高度（px），預設 220 */
  readonly height = input<number>();

  protected readonly w = signal(0);
  protected readonly h = signal(0);
  protected readonly at = signal(-1);
  protected readonly tipAt = signal('');
  private readonly id = chartId('lc');
  private readonly box = viewChild.required<ElementRef<HTMLDivElement>>('box');
  private readonly tip = viewChild.required<ElementRef<HTMLDivElement>>('tip');
  protected readonly g = computed(() => lineGeometry(this.id, this.w(), this.h(), this.labels(), this.series(), lineMax(this.series(), this.max())));
  protected readonly main = computed(() => this.series()[0]?.values ?? []);
  protected readonly show = computed(() => this.at() >= 0 && this.w() > 0);
  protected readonly aria = computed(() => lineLabel(this.label(), this.labels(), this.series(), this.unit()));
  protected readonly hostStyle = computed(() => (this.height() ? `--chart-h: ${this.height()}px` : null));

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.box().nativeElement;
      const ro = new ResizeObserver(() => { this.w.set(el.clientWidth); this.h.set(el.clientHeight); });
      ro.observe(el);
      destroy.onDestroy(() => ro.disconnect());
    });
    // 提示框量好尺寸後再定位
    effect(() => {
      const k = this.at(), g = this.g(), v = this.main()[k] ?? 0, w = this.w();
      if (k < 0) return;
      requestAnimationFrame(() => { const t = this.tip().nativeElement; this.tipAt.set(lineTipPos(g.x(k), g.y(v), t.offsetWidth, t.offsetHeight, w)); });
    });
  }
  protected val(v: number) { return lineTipValue(v, this.unit()); }
  protected move(e: MouseEvent) { this.at.set(lineIndexAt(e.clientX - (e.currentTarget as HTMLElement).getBoundingClientRect().left, this.w(), this.labels().length)); }
  protected key(e: KeyboardEvent) { const k = lineKey(e.key, this.at() < 0 ? 0 : this.at(), this.labels().length); if (k !== null) { e.preventDefault(); this.at.set(k); } }
  protected onFocus() { if (this.at() < 0) this.at.set(this.labels().length - 1); }
}
