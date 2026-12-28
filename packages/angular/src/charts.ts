import { Component, DestroyRef, ElementRef, afterRenderEffect, computed, effect, inject, input, linkedSignal, signal, untracked, viewChild } from '@angular/core';
import {
  barClass, barKey, barLabel, barMax, barPeak, barStyle, barTitle, chartId, fmtNum, fmtShort, stackAxisMax, stackTicks, legendStyle, lineIndexAt, lineKey, lineLabel,
  lineTipPos, lineTipSide, lineTipValue, lineDraw, lineIsMulti, lineMultiLabel, lineTween, lineView, legendLocked, toggleHidden, stackShown, LEGEND_LABEL, pieGradient, pieLabel, pieSlices, pieSliceStyle, pieTotal, stackBarStyle, stackClass, stackColClass, stackLabel, stackMax, stackPeak, stackSegStyle, stackTotals,
  type ChartItem, type ChartSeries, type LineSeries, type LineView, type PieItem, type PieSlice, type StackValueLabels,
} from '@wucarson/amoebic-core/chart';
import { growEnter, growValue } from '@wucarson/amoebic-core/motion';
import { seriesEmpty } from '@wucarson/amoebic-core/state';
import { DataBlank, DataBones, DataNote, DataStates } from './data-state';
import { SvgPath } from './icon';
import { growPhase } from './motion';

export type { ChartItem, ChartSeries, LineSeries, PieItem, StackValueLabels };

/** { '--c': 'x' } → '--c: x'（CSS 變數用 attr.style 綁，各版本行為一致） */
const css = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => k + ': ' + v).join('; ');

/** 圖例一項（折線圖）：icon＝<i> 的 class，style＝<i> 的 style */
interface LegendItem { name: string; icon: string; style?: string }

/**
 * 長條圖：比較各類別的數量，最高的一根用主色；滑過顯示數值。
 *   <div ccBarChart label="本週完成件數" [items]="items" unit="件"></div>
 */
@Component({
  selector: '[ccBarChart]',
  imports: [DataBlank, DataBones, DataNote],
  host: { class: 'chart' },
  template: `@if (state().busy) {<i class="dst-l" aria-hidden="true"></i>}@if (state().view === 'load') {<div ccDataBones="bar"></div>} @else if (state().view !== 'ready') {<div ccDataBlank="bar" [state]="state()" [error]="error()" [emptyText]="emptyText()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>} @else {<div class="bars" role="img" [attr.aria-label]="aria()">@for (x of items(); track x.label; let k = $index) {<div [class]="cls(k === peak())" [attr.style]="key(k)" [attr.title]="title(x)"><div><i [attr.style]="bar(x.value)"></i></div>{{ x.label }}</div>}</div>}@if (state().note) {<div [ccDataNote]="error()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>}`,
})
export class BarChart extends DataStates {
  protected readonly noData = computed(() => !this.items().length);
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  readonly label = input.required<string>();
  /** 3–12 個類別 */
  readonly items = input.required<ChartItem[]>();
  /** 數值單位，例：件、小時 */
  readonly unit = input('');
  /** 長條的上限；沒給用最大值 */
  readonly max = input<number>();
  /** 動態：第一次顯示時由 0 長出來；減少動態效果時不播 */
  readonly animate = input(false);
  private readonly p = growPhase(this.animate, () => this.state().view === 'ready');
  protected readonly peak = computed(() => barPeak(this.items()));
  protected readonly m = computed(() => barMax(this.items(), this.max()));
  protected readonly aria = computed(() => barLabel(this.label(), this.items(), this.unit()));
  protected readonly cls = barClass;
  protected key(k: number) { return css(barKey(k)); }
  protected bar(v: number) { return css(barStyle(growValue(this.p(), v), this.m())); }
  protected title(x: ChartItem) { return barTitle(x, this.unit()); }
}

/**
 * 堆疊圖：同時看總量與各系列組成；滑過圖例只看那個系列，點圖例隱藏或顯示。
 *   <div ccStackedChart label="各區告警" [labels]="areas" [series]="series" unit="件"></div>
 */
@Component({
  selector: '[ccStackedChart]',
  imports: [DataBlank, DataBones, DataNote],
  host: { class: 'chart', '[style.--chart-h]': "height() ? height() + 'px' : null" },
  template: `<div class="lg" role="group" [attr.aria-label]="lgLabel" (mouseleave)="on.set(-1)">@for (s of series(); track s.name; let i = $index) {<button type="button" [attr.class]="on() >= 0 && on() !== i ? 'off' : null" [attr.aria-pressed]="!hidden().includes(i)" [attr.aria-disabled]="locked(i)" (click)="toggle(i)" (mouseenter)="on.set(i)"><i [attr.style]="dot(i, s.color)"></i>{{ s.name }}</button>}</div>@if (state().busy) {<i class="dst-l" aria-hidden="true"></i>}@if (state().view === 'load') {<div ccDataBones="stack"></div>} @else if (state().view !== 'ready') {<div ccDataBlank="stack" [state]="state()" [error]="error()" [emptyText]="emptyText()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>} @else {<div [class]="stkCls()" role="img" [attr.aria-label]="aria()">@if (peak()) {<div class="stk-y" aria-hidden="true">@if (unit()) {<b>{{ unit() }}</b>}@for (v of ticks(); track $index) {<span><em>{{ num(v) }}</em><small>{{ short(v) }}</small></span>}</div>}@for (l of labels(); track l; let k = $index) {<div [class]="colCls(k)" [attr.style]="key(k)"><div class="stk-p"><div class="stk-bar" [attr.style]="bar(k)"><b class="num">{{ num(tot()[k]) }}</b>@for (s of vis(); track s.name; let i = $index) {<i [attr.class]="segCls(i)" [attr.style]="seg(s, i, k)"></i>}</div></div><span>{{ l }}</span></div>}</div>}@if (state().note) {<div [ccDataNote]="error()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>}`,
})
export class StackedChart extends DataStates {
  protected readonly noData = computed(() => seriesEmpty(this.labels(), this.series()));
  readonly label = input.required<string>();
  /** 類別（每根長條一個） */
  readonly labels = input.required<string[]>();
  /** 2–4 個系列（每根長條的分段） */
  readonly series = input.required<ChartSeries[]>();
  readonly unit = input('');
  readonly max = input<number>();
  /** 頂端數字：all＝每根都寫（預設）；peak＝只寫最高的一根，其他滑過才出現（類別多、長條窄時用，例：一個月 31 天） */
  readonly valueLabels = input<StackValueLabels>('all');
  /** 高度（px），預設 130；同一列卡片要等高時用 */
  readonly height = input<number>();
  /** 動態：第一次顯示時由 0 長出來；減少動態效果時不播 */
  readonly animate = input(false);
  private readonly p = growPhase(this.animate, () => this.state().view === 'ready');
  protected readonly on = signal(-1);
  /** 圖例關掉的系列 */
  protected readonly hidden = signal<number[]>([]);
  protected readonly lgLabel = LEGEND_LABEL;
  protected readonly vis = computed(() => stackShown(this.series(), this.hidden()));
  protected readonly tot = computed(() => stackTotals(this.labels(), this.vis()));
  protected readonly peak = computed(() => this.valueLabels() === 'peak');
  protected readonly m = computed(() => (this.peak() ? stackAxisMax(this.labels(), this.vis(), this.max()) : stackMax(this.labels(), this.vis(), this.max())));
  /** 縱軸刻度（只在 peak） */
  protected readonly ticks = computed(() => stackTicks(this.m()));
  protected readonly top = computed(() => stackPeak(this.tot()));
  protected readonly stkCls = computed(() => stackClass(this.on() >= 0, this.valueLabels()));
  protected readonly aria = computed(() => stackLabel(this.label(), this.labels(), this.vis().filter((_, i) => !this.hidden().includes(i)), this.unit()));
  protected readonly num = fmtNum;
  protected readonly short = fmtShort;
  protected locked(i: number) { return legendLocked(this.hidden(), i, this.series().length) || null; }
  protected toggle(i: number) { this.hidden.update((h) => toggleHidden(h, i, this.series().length)); }
  protected segCls(i: number) { return [this.on() === i && 'on', this.hidden().includes(i) && 'hid'].filter(Boolean).join(' ') || null; }
  protected key(k: number) { return css(barKey(k)); }
  protected colCls(k: number) { return stackColClass(this.peak() && k === this.top()); }
  protected bar(k: number) { return css(stackBarStyle(growValue(this.p(), this.tot()[k]), this.m())); }
  protected seg(s: ChartSeries, i: number, k: number) { return css(stackSegStyle(s, i, k)); }
  protected dot(i: number, c?: string) { return css(legendStyle(i, c)); }
}

/**
 * 圓餅圖（環狀）：整體的組成比例，中央顯示總數；滑過或聚焦一段，中央改顯示佔比。
 *   <div ccPieChart label="各類告警" [items]="items" unit="件" totalLabel="告警"></div>
 */
@Component({
  selector: '[ccPieChart]',
  imports: [SvgPath, DataBlank, DataBones, DataNote],
  host: { class: 'chart' },
  template: `@if (state().busy) {<i class="dst-l" aria-hidden="true"></i>}@if (state().view === 'load') {<div ccDataBones="pie"></div>} @else if (state().view !== 'ready') {<div ccDataBlank="pie" [state]="state()" [error]="error()" [emptyText]="emptyText()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>} @else {<div class="pie" [class.focus]="on() >= 0"><div class="pie-c" [class.enter]="enter()" role="img" [attr.aria-label]="aria()"><svg viewBox="0 0 120 120" aria-hidden="true"><g [ccPath]="defs()"></g>@for (s of slices(); track $index; let k = $index) {<path class="sg" [class.on]="on() === k" [attr.d]="s.d" [attr.fill]="fill(k)" [attr.style]="slice(s, k)" (mouseenter)="on.set(k)" (mouseleave)="on.set(-1)"></path>}</svg><div class="pie-m" aria-hidden="true"><b class="num">{{ center() }}</b><small>{{ on() >= 0 ? items()[on()].label : totalLabel() }}</small></div></div><div class="pie-l">@for (x of items(); track x.label; let k = $index) {<div class="pie-r" [class.on]="on() === k" tabindex="0" (mouseenter)="on.set(k)" (mouseleave)="on.set(-1)" (focus)="on.set(k)" (blur)="on.set(-1)"><i [attr.style]="dot(k)"></i><span>{{ x.label }}</span><b>{{ num(x.value) }}</b><em>{{ slices()[k].pct }}%</em></div>}</div></div>}@if (state().note) {<div [ccDataNote]="error()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>}`,
})
export class PieChart extends DataStates {
  protected readonly noData = computed(() => !this.items().length);
  readonly label = input.required<string>();
  /** 2–5 個部分 */
  readonly items = input.required<PieItem[]>();
  readonly unit = input('');
  /** 中央總數下方的說明，例：總工時 */
  readonly totalLabel = input('總計');
  /** 動態：第一次顯示時轉開；減少動態效果時不播 */
  readonly animate = input(false);
  private readonly p = growPhase(this.animate, () => this.state().view === 'ready');
  protected readonly enter = computed(() => growEnter(this.p()));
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
  imports: [SvgPath, DataBlank, DataBones, DataNote],
  host: { class: 'chart', '[attr.style]': 'hostStyle()' },
  template: `@if (series().length > 1) {<div class="lg" role="group" [attr.aria-label]="lgLabel">@for (x of legend(); track x.name; let i = $index) {<button type="button" [attr.aria-pressed]="!hidden().includes(i)" [attr.aria-disabled]="locked(i)" (click)="toggle(i)"><i [attr.class]="x.icon" [attr.style]="x.style ?? null"></i>{{ x.name }}</button>}</div>}@if (state().busy) {<i class="dst-l" aria-hidden="true"></i>}@if (state().view === 'load') {<div ccDataBones="line"></div>} @else if (state().view !== 'ready') {<div ccDataBlank="line" [state]="state()" [error]="error()" [emptyText]="emptyText()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>} @else {<div #box class="lc" [class.show]="show()" [class.enter]="enter()" role="img" [attr.aria-label]="aria()" tabindex="0" (mousemove)="move($event)" (mouseleave)="at.set(-1)" (focus)="onFocus()" (blur)="at.set(-1)" (keydown)="key($event)"><svg aria-hidden="true" [attr.viewBox]="w() ? '0 0 ' + w() + ' ' + h() : null" [ccPath]="svg()"></svg><i class="lc-g" [style.transform]="show() ? 'translateX(' + gx(at()) + 'px)' : null" [style.top]="show() && gm() ? gm()!.pad.t + 'px' : null"></i>@if (gm(); as m) {@for (i of m.shown; track i) {<i class="lc-d lc-dm" [attr.style]="dm(i)"></i>}} @else {<i class="lc-d" [style.transform]="show() ? 'translate(' + gx(at()) + 'px, ' + ly(lead(), at()) + 'px)' : null"></i>}<div #tip class="lc-t" aria-hidden="true" [style.transform]="show() ? tipAt() : null">@if (at() >= 0) {@if (gm(); as m) {<span>{{ labels()[at()] }}</span>@for (i of m.shown; track i) {<p class="lc-r"><i [attr.style]="dot(i)"></i>{{ series()[i].name }}<b class="num">{{ val(series()[i].values[at()] ?? 0, unitOf(i)) }}</b></p>}} @else {<span>{{ labels()[at()] }}</span><b class="num">{{ val(series()[lead()]?.values?.[at()] ?? 0) }}</b>@if (lead() === 0 && g().shown.includes(1)) {<small>{{ series()[1].name }} {{ val(series()[1].values[at()] ?? 0) }}</small>}}}</div></div>}@if (state().note) {<div [ccDataNote]="error()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>}`,
})
export class LineChart extends DataStates {
  protected readonly noData = computed(() => seriesEmpty(this.labels(), this.series()));
  readonly label = input.required<string>();
  /** X 軸標籤（例：月份） */
  readonly labels = input.required<string[]>();
  /**
   * 一般：第一個是主系列（實線＋面積），第二個是比較用（虛線，例：去年）。
   * 多系列：任一系列給 unit／color／dashed 或超過 2 條時，每條一個系列色，同單位共用一個 Y 軸；最多 4 條線、3 個軸（左 1、右 2）
   */
  readonly series = input.required<LineSeries[]>();
  readonly unit = input('');
  readonly max = input<number>();
  /** 圖的高度（px），預設 220 */
  readonly height = input<number>();
  /** 動態：第一次顯示時由左往右畫出；減少動態效果時不播 */
  readonly animate = input(false);
  private readonly p = growPhase(this.animate, () => this.state().view === 'ready');
  protected readonly enter = computed(() => growEnter(this.p()));

  protected readonly w = signal(0);
  protected readonly h = signal(0);
  protected readonly at = signal(-1);
  protected readonly tipAt = signal('');
  private readonly id = chartId('lc');
  private readonly box = viewChild<ElementRef<HTMLDivElement>>('box');
  private readonly tip = viewChild<ElementRef<HTMLDivElement>>('tip');
  /** 圖例關掉的系列 */
  protected readonly hidden = signal<number[]>([]);
  protected readonly lgLabel = LEGEND_LABEL;
  private readonly multi = computed(() => lineIsMulti(this.series()));
  /** 目標畫面；點圖例時從目前畫面過渡過去（換資料、改大小直接到位） */
  private readonly target = computed(() => lineView(this.series(), this.hidden(), this.unit(), this.max(), this.w() || Infinity));
  /** 目前畫面：hidden 沒變就跟著 target；hidden 變了先留在原處，由 lineTween 推過去 */
  private readonly view = linkedSignal<{ t: LineView; h: number[] }, LineView>({
    source: () => ({ t: this.target(), h: this.hidden() }),
    computation: (src, prev) => (prev && prev.source.h !== src.h ? prev.value : src.t),
  });
  protected readonly g = computed(() => lineDraw(this.id, this.w(), this.h(), this.labels(), this.series(), this.view()));
  protected readonly gm = computed(() => (this.multi() ? this.g() : null));
  protected readonly svg = computed(() => this.g().svg);
  /** 游標、提示框跟著的線：第一條完整看得到的 */
  protected readonly lead = computed(() => this.g().shown[0] ?? 0);
  protected readonly legend = computed<LegendItem[]>(() => (this.multi()
    ? this.series().map((x, i) => ({ name: x.name, icon: x.dashed ? 'ln dsh' : 'ln', style: css(legendStyle(i, x.color)) }))
    : this.series().slice(0, 2).map((x, i) => (i ? { name: x.name, icon: 'ln dsh', style: '--c: var(--line-strong)' } : { name: x.name, icon: 'ln grd' }))));
  protected readonly show = computed(() => this.at() >= 0 && this.w() > 0);
  protected readonly aria = computed(() => {
    if (!this.multi()) return lineLabel(this.label(), this.labels(), this.series(), this.unit(), this.hidden());
    const visible = this.target().alpha.map((a, i) => (a >= 1 ? i : -1)).filter((i) => i >= 0);
    return lineMultiLabel(this.label(), this.labels(), this.series(), visible, this.unit());
  });
  protected readonly hostStyle = computed(() => (this.height() ? `--chart-h: ${this.height()}px` : null));

  constructor() {
    super();
    const destroy = inject(DestroyRef);
    // 圖表區出現時（資料到了）才量大小
    afterRenderEffect((onCleanup) => {
      const el = this.box()?.nativeElement;
      if (!el) return;
      const ro = new ResizeObserver(() => { this.w.set(el.clientWidth); this.h.set(el.clientHeight); });
      ro.observe(el);
      onCleanup(() => ro.disconnect());
    });
    // hidden 變了才過渡（換資料、改大小由 view 直接到位）；下一次改變或銷毀時取消
    let stop = () => {}, was: number[] | undefined;
    effect(() => {
      const t = this.target(), h = this.hidden();
      untracked(() => {
        stop(); stop = () => {};
        if (was === undefined || was === h) { was = h; return; }
        was = h;
        stop = lineTween(this.box()?.nativeElement ?? null, this.view(), t, (v) => this.view.set(v));
      });
    });
    destroy.onDestroy(() => stop());
    // 提示框量好尺寸後再定位
    effect(() => {
      const k = this.at(), gm = this.gm(), w = this.w();
      if (k < 0) return;
      const x = this.gx(k), y = gm ? 0 : this.ly(this.lead(), k);
      requestAnimationFrame(() => { const t = this.tip()?.nativeElement; if (t) this.tipAt.set(gm ? lineTipSide(x, gm.pad.t, t.offsetWidth, w) : lineTipPos(x, y, t.offsetWidth, t.offsetHeight, w)); });
    });
  }
  protected gx(k: number) { return this.g().x(k); }
  protected ly(i: number, k: number) { return this.g().y(i, this.series()[i]?.values[k] ?? 0); }
  protected dm(i: number) { return css(legendStyle(i, this.series()[i].color)) + (this.show() ? `; transform: translate(${this.gx(this.at())}px, ${this.ly(i, this.at())}px)` : ''); }
  protected dot(i: number) { return css(legendStyle(i, this.series()[i].color)); }
  protected unitOf(i: number) { return this.series()[i].unit ?? this.unit(); }
  protected locked(i: number) { return legendLocked(this.hidden(), i, this.series().length) || null; }
  protected toggle(i: number) { this.hidden.update((h) => toggleHidden(h, i, this.series().length)); }
  protected val(v: number, unit = this.unit()) { return lineTipValue(v, unit); }
  protected move(e: MouseEvent) { this.at.set(lineIndexAt(e.clientX - (e.currentTarget as HTMLElement).getBoundingClientRect().left, this.w(), this.labels().length, this.g().pad)); }
  protected key(e: KeyboardEvent) { const k = lineKey(e.key, this.at() < 0 ? 0 : this.at(), this.labels().length); if (k !== null) { e.preventDefault(); this.at.set(k); } }
  protected onFocus() { if (this.at() < 0) this.at.set(this.labels().length - 1); }
}
