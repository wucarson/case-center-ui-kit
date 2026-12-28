import { Component, computed, input } from '@angular/core';
import { chartId } from '@wucarson/amoebic-core/chart';
import {
  GAUGE_WORDS, SPARK_H, gaugeClass, gaugeDash, gaugeEnd, gaugeGradient, gaugeGeometry, gaugeNum, gaugeRound, gaugeText, gaugeTickClass, hasZones, blockStyle, meterFill, meterState, meterTick, sparkClass, sparkGeometry, sparkGradient, sparkLabel, zoneOf,
  type MeterVariant, type SparkOptions, type Tone,
} from '@wucarson/amoebic-core/measure';
import { growEnter, growValue } from '@wucarson/amoebic-core/motion';
import { SvgPath } from './icon';
import { CountNum, growPhase } from './motion';

export type { MeterVariant, SparkOptions, Tone };

/** { '--c': 'x' } → '--c: x'（CSS 變數用 attr.style 綁，各版本行為一致） */
const css = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => k + ': ' + v).join('; ');

/**
 * 迷你趨勢線：沒有座標軸的小折線，放在表格、清單、統計卡或句子裡看走勢。
 *   <div ccSparkline [values]="load" [threshold]="85"></div>
 *   句子裡：<span ccSparkline size="sm" [values]="load"></span>
 */
@Component({
  selector: '[ccSparkline]',
  imports: [SvgPath],
  host: { '[class]': 'cls()', '[attr.role]': 'label() ? "img" : null', '[attr.aria-label]': 'aria()', '[attr.aria-hidden]': 'label() ? null : "true"' },
  template: `<svg [attr.viewBox]="vb" preserveAspectRatio="none" aria-hidden="true"><g [ccPath]="defs"></g>@if (g().th != null) {<line class="spk-th" x1="0" x2="100" [attr.y1]="g().th" [attr.y2]="g().th"></line>}@if (g().base != null) {<line class="spk-bl" x1="0" x2="100" [attr.y1]="g().base" [attr.y2]="g().base"></line>}<g><path [attr.fill]="fill" [attr.d]="g().area"></path><path class="spk-l" [attr.d]="g().line"></path></g></svg><i class="spk-d" [style.top]="g().dotTop"></i>`,
})
export class Sparkline {
  /** 數值（舊→新），8–30 個點 */
  readonly values = input.required<number[]>();
  /** 單獨使用時給名稱：讀屏念出走勢與目前值；旁邊已有數字時不給（讀屏略過） */
  readonly label = input<string>();
  /** 讀屏念目前值用的單位 */
  readonly unit = input('');
  /** 縱軸範圍；沒給依資料自動留邊 */
  readonly min = input<number>();
  readonly max = input<number>();
  /** 門檻（灰色虛線） */
  readonly threshold = input<number>();
  /** 基準線（灰色點線）：平均、目標、上期 */
  readonly baseline = input<number>();
  /** 線色：ok／warn／bad；預設主色 */
  readonly tone = input<Tone>();
  /** sm：放在句子裡 */
  readonly size = input<'sm' | 'md'>();
  /** 動態：第一次顯示時由左往右畫出；減少動態效果時不播 */
  readonly animate = input(false);
  private readonly p = growPhase(this.animate);

  private readonly id = chartId('spk');
  protected readonly vb = `0 0 100 ${SPARK_H}`;
  protected readonly defs = `<defs>${sparkGradient(this.id)}</defs>`;
  protected readonly fill = `url(#${this.id})`;
  protected readonly cls = computed(() => { const c = sparkClass(this.tone(), this.size()); return growEnter(this.p()) ? c + ' enter' : c; });
  protected readonly g = computed(() => sparkGeometry(this.values(), { min: this.min(), max: this.max(), threshold: this.threshold(), baseline: this.baseline() }));
  protected readonly aria = computed(() => { const l = this.label(); return l ? sparkLabel(l, this.values(), this.unit()) : null; });
}

/**
 * 儀表：240° 半環看目前值落在哪個區間；跨過門檻整個儀表換色，數字下方寫出狀態。
 *   <div ccGauge label="CPU 負載" [value]="64" [warn]="70" [danger]="90" unit="%"></div>
 */
@Component({
  selector: '[ccGauge]',
  imports: [SvgPath, CountNum],
  host: { '[class]': 'cls()', role: 'meter', '[attr.aria-label]': 'label()', '[attr.aria-valuemin]': 'min()', '[attr.aria-valuemax]': 'max()', '[attr.aria-valuenow]': 'r()', '[attr.aria-valuetext]': 'text()' },
  template: `<div class="gg-c"><svg viewBox="0 0 120 100" aria-hidden="true"><g [ccPath]="defs"></g><path class="gg-tr" [attr.d]="g().track"></path><circle class="gg-h" [attr.cx]="e().cx" [attr.cy]="e().cy" r="10"></circle><path class="gg-v" [attr.d]="g().track" pathLength="100" [style.stroke]="stroke" [style.stroke-dasharray]="dash()"></path>@for (t of g().ticks; track $index) {<circle [attr.class]="tick(t.at)" [attr.cx]="t.cx" [attr.cy]="t.cy" r="2.6"></circle>}<text [attr.x]="g().minAt.x" [attr.y]="g().minAt.y" text-anchor="middle">{{ min() }}</text><text [attr.x]="g().maxAt.x" [attr.y]="g().maxAt.y" text-anchor="middle">{{ max() }}</text></svg><div class="gg-m"><b class="num" [ccCount]="r()" [animate]="animate()" [from]="from()" [digits]="decimals() || undefined">{{ num() }}</b><small>{{ unit() }}</small>@if (state()) {<em class="gg-s">@for (w of words; track w) {<i>{{ w }}</i>}</em>}</div></div><p class="gg-l">{{ label() }}</p>`,
})
export class Gauge {
  /** 名稱（顯示在下方，也是讀屏名稱） */
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly min = input(0);
  readonly max = input(100);
  /** 警告門檻（軌道上的小點；跨過整個儀表換警示色） */
  readonly warn = input<number>();
  /** 危險門檻 */
  readonly danger = input<number>();
  /** 單位，例：%、°C */
  readonly unit = input('');
  /** 小數位數，預設 0（整數）；功率因數 0.92 給 2 */
  readonly decimals = input(0);
  /** 越大越好（電池電量、良率）：低於門檻才警告 */
  readonly goodHigh = input<boolean>();
  /** sm：表格、側欄；lg：大螢幕的主角 */
  readonly size = input<'sm' | 'md' | 'lg'>();
  /** 動態：第一次顯示時由下限長到目前值（數字跟著滾）；減少動態效果時不播 */
  readonly animate = input(false);
  private readonly p = growPhase(this.animate);

  protected readonly words = GAUGE_WORDS;
  private readonly id = chartId('gg');
  protected readonly defs = `<defs>${gaugeGradient(this.id)}</defs>`;
  protected readonly stroke = `url(#${this.id})`;
  /** 有給門檻才寫狀態 */
  protected readonly state = computed(() => hasZones(this.warn(), this.danger()));
  protected readonly z = computed(() => zoneOf(this.value(), this.warn(), this.danger(), this.goodHigh()));
  protected readonly cls = computed(() => gaugeClass(this.z(), this.size()));
  protected readonly g = computed(() => gaugeGeometry(this.min(), this.max(), this.warn(), this.danger()));
  protected readonly r = computed(() => gaugeRound(this.value(), this.decimals()));
  protected readonly num = computed(() => gaugeNum(this.value(), this.decimals()));
  protected readonly from = computed(() => Math.round(this.min()));
  /** 畫出來的值（第一次顯示時先畫下限） */
  private readonly v = computed(() => growValue(this.p(), this.value(), this.min()));
  protected readonly text = computed(() => gaugeText(this.value(), this.unit(), this.z(), this.decimals(), this.state()));
  protected readonly dash = computed(() => gaugeDash(this.v(), this.min(), this.max()));
  protected readonly e = computed(() => gaugeEnd(this.v(), this.min(), this.max()));
  protected tick(at: number) { return gaugeTickClass(this.v(), at); }
}

/**
 * 量表：橫條顯示數值在已知範圍內的位置；門檻刻在軌道上，跨過時換色並寫出狀態。分段版用在等級。
 *   <div ccMeter label="記憶體" [value]="78" [warn]="75" [danger]="90"></div>
 *   <div ccMeter label="訊號強度" [value]="3" [steps]="4"></div>
 *   <div ccMeter label="頻寬" [value]="62" variant="blocks"></div>
 */
@Component({
  selector: '[ccMeter]',
  host: { '[class]': 'm().cls', role: 'meter', '[attr.aria-label]': 'label()', '[attr.aria-valuemin]': 'm().min', '[attr.aria-valuemax]': 'm().max', '[attr.aria-valuenow]': 'value()', '[attr.aria-valuetext]': 'm().valuetext' },
  template: `<span>{{ label() }}</span><b><em class="mt-s">@for (w of m().words; track w) {<i>{{ w }}</i>}</em><i class="num">{{ m().text }}</i></b>@if (m().cells) {<div [class]="m().steps ? 'mt-b steps' : 'mt-b blocks'">@for (j of cells(); track j) {<i [class.on]="j < m().on" [attr.style]="m().steps ? null : block(j)"></i>}</div>} @else {<div class="mt-b" [attr.style]="fillStyle()"><i></i>@if (m().warn != null) {<u [attr.style]="tickStyle(m().warn!)"></u>}@if (m().danger != null) {<u [attr.style]="tickStyle(m().danger!)"></u>}</div>}`,
})
export class Meter {
  /** 名稱（左上，也是讀屏名稱） */
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly min = input<number>();
  readonly max = input<number>();
  /** 警告門檻（軌道上的刻線） */
  readonly warn = input<number>();
  /** 危險門檻 */
  readonly danger = input<number>();
  /** 單位，預設 % */
  readonly unit = input<string>();
  /** 樣式：bar＝連續橫條（預設）；blocks＝10 格方塊、一格 10%；steps＝分段等級 */
  readonly variant = input<MeterVariant>();
  /** 分段版：格數（訊號、強度等級），value 是亮幾格；給了就是分段版 */
  readonly steps = input<number>();
  /** 越大越好（分段版預設是） */
  readonly goodHigh = input<boolean>();
  /** 固定小數位數；不給最多 1 位 */
  readonly decimals = input<number>();
  /** 三個區間的文字，預設：正常／偏高／過高（goodHigh：正常／偏低／過低；分段版：良好／普通／微弱） */
  readonly words = input<string[]>();
  /** 動態：第一次顯示時橫條由下限長到目前值；減少動態效果時不播 */
  readonly animate = input(false);
  private readonly p = growPhase(this.animate);

  protected readonly m = computed(() => meterState({ value: this.value(), min: this.min(), max: this.max(), warn: this.warn(), danger: this.danger(), unit: this.unit(), variant: this.variant(), steps: this.steps(), goodHigh: this.goodHigh(), decimals: this.decimals(), words: this.words() }));
  protected readonly cells = computed(() => Array.from({ length: this.m().cells }, (_, j) => j));
  protected readonly fillStyle = computed(() => css(meterFill(growValue(this.p(), this.value(), this.m().min), this.m().min, this.m().max)));
  protected block(j: number) { return css(blockStyle(j)); }
  protected tickStyle(t: number) { return css(meterTick(t, this.m().min, this.m().max)); }
}
