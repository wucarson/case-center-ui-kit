import { Component, Directive, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { focusNth } from '@wucarson/amoebic-core/choice';
import { chipExit, chipFocusAfter, chipRemoveLabel, chipsLabel, withoutAt, type ChipShape } from '@wucarson/amoebic-core/chips';
import { isActivateKey } from '@wucarson/amoebic-core/dom';
import {
  countUp, numText, legendDotStyle, segmentBarLabel, segmentStyle, segmentTotal, statClass, statsStyle, type BarSegment, type StatItem,
} from '@wucarson/amoebic-core/metrics';
import { fileTone, uploadBarLabel, uploadClass, uploadText, uploadWidth, type UploadStatus } from '@wucarson/amoebic-core/upload';
import { fmtNum } from '@wucarson/amoebic-core/chart';
import { DELTA_ARROW, DELTA_PT, deltaClass, deltaLabel, deltaText, targetPct, targetStyle, trendStatsStyle, type TrendStat } from '@wucarson/amoebic-core/measure';
import { growValue } from '@wucarson/amoebic-core/motion';
import { Icon, SvgPath } from './icon';
import { Sparkline } from './measure';
import { growPhase } from './motion';

export type { BarSegment, StatItem, TrendStat, UploadStatus };

/** { '--c': 'x' } → '--c: x'（CSS 變數用 attr.style 綁，各版本行為一致） */
const css = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => k + ': ' + v).join('; ');

/** <b ccNum [value]="42" [animate]="true">：數字；animate 時第一次顯示從 from（預設 0）滾上來，換值從舊值滾到新值 */
@Directive({ selector: 'b[ccNum]', host: { class: 'num' } })
export class MetricNum {
  readonly value = input.required<number | string>({ alias: 'ccNum' });
  readonly animate = input(false);
  /** 第一次顯示的起點 */
  readonly from = input(0);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private prev: number | string | undefined;
  constructor() {
    effect((onCleanup) => {
      const v = this.value(), from = this.prev === undefined ? untracked(this.from) : this.prev;
      this.prev = v;
      if (untracked(this.animate) && typeof v === 'number' && typeof from === 'number') onCleanup(countUp(this.el, from, v));
      else this.el.textContent = numText(v);
    });
  }
}

/**
 * 統計卡：一列重點數字；第一個常設為重點（hot，主色）。
 *   <div ccStatRow [items]="stats"></div>
 */
@Component({
  selector: '[ccStatRow]',
  imports: [MetricNum, Icon],
  host: { class: 'stats', role: 'list', '[class.lead]': 'lead()', '[attr.style]': 'style()' },
  template: `@for (s of items(); track s.label) {<div [class]="cls(s.hot)" role="listitem"><span>{{ s.label }}</span><b [ccNum]="s.value" [animate]="animate()"></b>@if (s.unit) {<small>{{ s.unit }}</small>}@if (s.icon) {<i class="st-ic" aria-hidden="true"><svg [ccIcon]="s.icon"></svg></i>}</div>}`,
})
export class StatRow {
  /** 2–4 個重點數字 */
  readonly items = input.required<StatItem[]>();
  /** 動態：第一次顯示時數字從 0 滾上來（趨勢線由左往右畫出），之後數字變動時滾動更新 */
  readonly animate = input(false);
  /** 第一張是總數、後面是組成：放不下一排時總數佔滿一列，組成在下面並排（建議 3 張） */
  readonly lead = input(false);
  protected readonly style = computed(() => css(statsStyle(this.items().length)));
  protected readonly cls = statClass;
}

/**
 * 趨勢統計卡：數字＋和前期比較的變化（箭頭＝增減、顏色＝好壞）＋迷你趨勢線或目標進度。
 *   <div ccStatTrend [items]="stats"></div>
 */
@Component({
  selector: '[ccStatTrend]',
  imports: [MetricNum, Sparkline, SvgPath, Icon],
  host: { class: 'stats', role: 'list', '[attr.style]': 'style()' },
  template: `@for (s of items(); track s.label) {<div class="stat" role="listitem"><span>{{ s.label }}</span><div class="st-m"><p><b [ccNum]="s.value" [animate]="animate()"></b>@if (s.unit) {<small>{{ s.unit }}</small>}</p>@if (s.trend && s.target == null) {<div ccSparkline [values]="s.trend" [baseline]="s.baseline" [animate]="animate()"></div>}</div>@if (s.delta != null) {<p class="st-dr"><strong [class]="dCls(s)" aria-hidden="true"><svg viewBox="0 0 10 10" aria-hidden="true" [ccPath]="arrow"></svg><i class="num">{{ dText(s.delta, s.deltaUnit) }}</i>@if (s.deltaUnit === 'pt') {<i>{{ pt }}</i>}</strong><em aria-hidden="true">{{ s.compare ?? '較昨日' }}</em><em class="st-sr">{{ dLabel(s) }}</em></p>}@if (s.target != null) {<div class="st-t" [attr.style]="tStyle(s)"><i></i><p class="st-tc"><strong class="num">{{ tPct(s) }}%</strong><em>已達成</em><em class="r">目標</em><strong class="num">{{ num(s.target) }}</strong></p></div>}@if (s.icon) {<i class="st-ic" aria-hidden="true"><svg [ccIcon]="s.icon"></svg></i>}</div>}`,
})
export class StatTrend {
  /** 2–4 個數字；每個可加變化（delta）、近期走勢（trend）或目標（target） */
  readonly items = input.required<TrendStat[]>();
  /** 動態：第一次顯示時數字從 0 滾上來（趨勢線由左往右畫出），之後數字變動時滾動更新 */
  readonly animate = input(false);
  protected readonly style = computed(() => css(trendStatsStyle(this.items().length)));
  protected readonly arrow = DELTA_ARROW;
  protected readonly num = fmtNum;
  protected readonly dText = deltaText;
  protected readonly pt = DELTA_PT;
  protected dCls(s: TrendStat) { return deltaClass(s.delta ?? 0, s.better); }
  protected dLabel(s: TrendStat) { return deltaLabel(s.delta ?? 0, s.better, s.compare, s.deltaUnit); }
  protected tStyle(s: TrendStat) { return css(targetStyle(s.value, s.target ?? 0)); }
  protected tPct(s: TrendStat) { return targetPct(s.value, s.target ?? 0); }
}

/**
 * 分段統計條：總數＋比例條＋圖例數字（顏色不是唯一資訊）。
 *   <div ccSegmentedBar [segments]="segs" unit="件工單"></div>
 */
@Component({
  selector: '[ccSegmentedBar]',
  imports: [MetricNum],
  host: { class: 'sb' },
  template: `<div class="sb-h"><b [ccNum]="total()" [animate]="animate()"></b><span>{{ unit() }}</span></div><div class="sb-b" role="img" [attr.aria-label]="barLabel()">@for (s of segments(); track s.label; let i = $index) {<i [attr.style]="seg(s, i)"></i>}</div><div class="sb-l">@for (s of segments(); track s.label; let i = $index) {<span><i [attr.style]="dot(s, i)"></i>{{ s.label }}<b [ccNum]="s.value" [animate]="animate()"></b></span>}</div>`,
})
export class SegmentedBar {
  readonly segments = input.required<BarSegment[]>();
  /** 總數後的單位，例：「件工單」 */
  readonly unit = input('件');
  /** 動態：第一次顯示時比例條由 0 長出來、數字從 0 滾上來，之後數字變動時滾動更新 */
  readonly animate = input(false);
  private readonly p = growPhase(this.animate);
  protected readonly total = computed(() => segmentTotal(this.segments()));
  protected readonly barLabel = computed(() => segmentBarLabel(this.segments(), this.unit()));
  protected seg(s: BarSegment, i: number) { return css(segmentStyle({ ...s, value: growValue(this.p(), s.value) }, i)); }
  protected dot(s: BarSegment, i: number) { return css(legendDotStyle(s, i)); }
}

const FILE = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>';

/**
 * 檔案上傳：一個附件的進度、完成或失敗；圖示顏色依檔案類型。
 *   <div ccUpload name="設計規範_v3.pdf" status="uploading" [progress]="45" [size]="2.4"></div>
 */
@Component({
  selector: '[ccUpload]',
  imports: [SvgPath],
  host: { '[class]': 'cls()' },
  template: `<span class="up-i" [attr.style]="tone()"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="file"></svg></span><div class="up-m"><div class="up-r"><span class="roll nm"><span>{{ name() }}</span></span><span class="st num" aria-live="polite">{{ text() }}</span></div><div class="up-b" role="progressbar" [attr.aria-label]="barLabel()" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="now()"><i [style.width]="pct()"></i></div></div>`,
})
export class Upload {
  /** 檔名（含副檔名，圖示顏色依副檔名） */
  readonly name = input.required<string>();
  readonly status = input.required<UploadStatus>();
  /** 上傳進度 0–100 */
  readonly progress = input(0);
  /** 檔案大小（MB）：給了就寫「1.1 / 2.4 MB・45%」 */
  readonly size = input<number>();

  protected readonly file = FILE;
  protected readonly cls = computed(() => uploadClass(this.status()));
  protected readonly tone = computed(() => '--tone: ' + fileTone(this.name()));
  protected readonly pct = computed(() => uploadWidth(this.status(), this.progress()));
  protected readonly now = computed(() => parseFloat(this.pct()));
  protected readonly text = computed(() => uploadText(this.status(), this.progress(), this.size()));
  protected readonly barLabel = computed(() => uploadBarLabel(this.name()));
}

const X = '<path d="M6 6l12 12M18 6L6 18"/>';

/**
 * 篩選標籤：目前套用的篩選條件，可逐一移除（縮小淡出，焦點移到下一個）。
 *   <div ccFilterChips [(items)]="filters"></div>
 */
@Component({
  selector: '[ccFilterChips]',
  imports: [SvgPath],
  host: { class: 'chips', '[class.pill]': "shape() === 'pill'", '[class.rd]': "shape() === 'rounded'", '[class.sq]': "shape() === 'square'", role: 'list', '[attr.aria-label]': 'ariaLabel() ?? listLabel' },
  template: `@for (t of items(); track t; let i = $index) {<span class="chip" role="listitem">{{ t }}<u role="button" tabindex="0" [attr.aria-label]="removeLabel(t)" (click)="remove(i, false)" (keydown)="onKey($event, i)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="x"></svg></u></span>}`,
})
export class FilterChips {
  /** 目前套用的條件 */
  readonly items = model.required<string[]>();
  /** 圓角：不給＝跟著全站的標籤形狀（--radius-tag）；pill 膠囊、rounded 圓角、square 小圓角 */
  readonly shape = input<ChipShape>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  protected readonly x = X;
  protected readonly listLabel = chipsLabel;
  protected readonly removeLabel = chipRemoveLabel;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected async remove(i: number, keyboard: boolean) {
    const n = this.items().length;
    await chipExit(this.host.children[i]);
    this.items.set(withoutAt(this.items(), i));
    const f = chipFocusAfter(i, n);
    if (keyboard && f >= 0) requestAnimationFrame(() => focusNth(this.host, '.chip u', f));
  }
  protected onKey(e: KeyboardEvent, i: number) { if (isActivateKey(e.key)) { e.preventDefault(); this.remove(i, true); } }
}
