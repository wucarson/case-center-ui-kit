<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import {
  chartId, legendStyle, lineDraw, lineIndexAt, lineIsMulti, lineKey, lineLabel, lineMultiLabel, lineTipPos, lineTipSide, lineTipValue, lineTween, lineView, toggleHidden, type LineSeries,
} from '@wucarson/amoebic-core/chart';
import { growEnter } from '@wucarson/amoebic-core/motion';
import ChartLegend, { type LegendItem } from './ChartLegend.vue';
import { dataState, seriesEmpty } from '@wucarson/amoebic-core/state';
import DataBlank from './DataBlank.vue';
import DataNote from './DataNote.vue';
import { useGrow } from './motion';
import type { StyleProp } from './util';

/** 折線圖：看隨時間的趨勢，可疊一條比較虛線；滑鼠或方向鍵逐點看數值；點圖例隱藏或顯示線。規則在 core/chart.ts。 */
const p = withDefaults(defineProps<{
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  label: string;
  /** X 軸標籤（例：月份） */
  labels: string[];
  /**
   * 一般：第一個是主系列（實線＋面積），第二個是比較用（虛線，例：去年）。
   * 多系列：任一系列給 unit／color／dashed 或超過 2 條時，每條一個系列色，同單位共用一個 Y 軸；最多 4 條線、3 個軸（左 1、右 2）
   */
  series: LineSeries[];
  unit?: string;
  max?: number;
  /** 圖的高度（px），預設 220 */
  height?: number;
  /** 動態：第一次顯示時由左往右畫出；減少動態效果時不播 */
  animate?: boolean;
  /** 載入中：還沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 */
  loading?: boolean;
  /** 載入失敗：true 或說明文字。已有資料時保留資料，下方加一行提示 */
  error?: boolean | string;
  /** 沒有資料時的文字，預設「目前沒有資料」；空字串＝不顯示空狀態 */
  emptyText?: string;
  /** 按「重試」（@retry）；沒給就不顯示按鈕 */
  onRetry?: () => void;
  style?: StyleProp;
}>(), { unit: '' });
const state = computed(() => dataState({ loading: p.loading, error: p.error, emptyText: p.emptyText, empty: seriesEmpty(p.labels, p.series) }));
const phase = useGrow(p.animate, () => state.value.view === 'ready');
const box = ref<HTMLDivElement>(), tip = ref<HTMLDivElement>();
const w = ref(0), h = ref(0), at = ref(-1), tipAt = ref('');
const hidden = ref<number[]>([]);
const id = chartId('lc');
let ro: ResizeObserver | undefined;
// 圖表區出現時（資料到了）才量大小
onMounted(() => watch(box, (el) => { ro?.disconnect(); if (!el) return; ro = new ResizeObserver(() => { w.value = el.clientWidth; h.value = el.clientHeight; }); ro.observe(el); }, { immediate: true, flush: 'post' }));
const multi = computed(() => lineIsMulti(p.series));
// 目標畫面；點圖例時從目前畫面過渡過去（換資料、改大小直接到位）
const target = computed(() => lineView(p.series, hidden.value, p.unit, p.max, w.value || Infinity));
const view = shallowRef(target.value);
let was = hidden.value, stop = () => {};
watch(target, (t) => {
  stop(); stop = () => {};
  if (was === hidden.value) { view.value = t; return; }
  was = hidden.value;
  stop = lineTween(box.value ?? null, view.value, t, (v) => { view.value = v; });
});
onBeforeUnmount(() => { ro?.disconnect(); stop(); });
const g = computed(() => lineDraw(id, w.value, h.value, p.labels, p.series, view.value));
// 游標、提示框跟著的線：第一條完整看得到的
const lead = computed(() => g.value.shown[0] ?? 0);
const ly = (i: number, k: number) => g.value.y(i, p.series[i]?.values[k] ?? 0);
const gx = (k: number) => g.value.x(k);
const visible = computed(() => target.value.alpha.map((a, i) => (a >= 1 ? i : -1)).filter((i) => i >= 0));
const show = computed(() => at.value >= 0 && w.value > 0);
// 提示框量好尺寸後再定位
watch([at, g, lead, w], async () => {
  if (at.value < 0) return;
  await nextTick();
  const t = tip.value; if (!t || at.value < 0) return;
  tipAt.value = multi.value ? lineTipSide(gx(at.value), g.value.pad.t, t.offsetWidth, w.value) : lineTipPos(gx(at.value), ly(lead.value, at.value), t.offsetWidth, t.offsetHeight, w.value);
});
const move = (e: MouseEvent) => { at.value = lineIndexAt(e.clientX - (e.currentTarget as HTMLElement).getBoundingClientRect().left, w.value, p.labels.length, g.value.pad); };
const key = (e: KeyboardEvent) => { const k = lineKey(e.key, at.value < 0 ? 0 : at.value, p.labels.length); if (k !== null) { e.preventDefault(); at.value = k; } };
const onFocus = () => { if (at.value < 0) at.value = p.labels.length - 1; };
const toggle = (i: number) => { hidden.value = toggleHidden(hidden.value, i, p.series.length); };
const legend = computed<LegendItem[]>(() => (multi.value
  ? p.series.map((x, i) => ({ name: x.name, icon: x.dashed ? 'ln dsh' : 'ln', style: legendStyle(i, x.color) }))
  : p.series.slice(0, 2).map((x, i) => (i ? { name: x.name, icon: 'ln dsh', style: { '--c': 'var(--line-strong)' } } : { name: x.name, icon: 'ln grd' }))));
const unitOf = (i: number) => p.series[i].unit ?? p.unit;
const aria = computed(() => (multi.value ? lineMultiLabel(p.label, p.labels, p.series, visible.value, p.unit) : lineLabel(p.label, p.labels, p.series, p.unit, hidden.value)));
const gStyle = computed(() => (show.value ? { transform: `translateX(${gx(at.value)}px)`, ...(multi.value ? { top: g.value.pad.t + 'px' } : {}) } : undefined));
const dStyle = (i: number) => ({ ...legendStyle(i, p.series[i].color), ...(show.value ? { transform: `translate(${gx(at.value)}px, ${ly(i, at.value)}px)` } : {}) });
const hs = computed(() => (p.height ? { '--chart-h': p.height + 'px' } : {}));
</script>

<template>
  <div class="chart" :aria-busy="loading || undefined" :style="[style, hs]"><ChartLegend v-if="series.length > 1" :items="legend" :hidden="hidden" @toggle="toggle" /><i v-if="state.busy" class="dst-l" aria-hidden="true" /><DataBlank v-if="state.view !== 'ready'" kind="line" :state="state" :error="error" :empty-text="emptyText" :on-retry="onRetry" /><div v-else ref="box" :class="['lc', { show, enter: growEnter(phase) }]" role="img" :aria-label="aria" tabindex="0" @mousemove="move" @mouseleave="at = -1" @focus="onFocus" @blur="at = -1" @keydown="key"><svg aria-hidden="true" :viewBox="w ? `0 0 ${w} ${h}` : undefined" v-html="g.svg" /><i class="lc-g" :style="gStyle" /><template v-if="multi"><i v-for="i in g.shown" :key="i" class="lc-d lc-dm" :style="dStyle(i)" /></template><i v-else class="lc-d" :style="show ? { transform: `translate(${gx(at)}px, ${ly(lead, at)}px)` } : undefined" /><div ref="tip" class="lc-t" aria-hidden="true" :style="show ? { transform: tipAt } : undefined"><template v-if="at >= 0 && multi"><span>{{ labels[at] }}</span><p v-for="i in g.shown" :key="i" class="lc-r"><i :style="legendStyle(i, series[i].color)" />{{ series[i].name }}<b class="num">{{ lineTipValue(series[i].values[at] ?? 0, unitOf(i)) }}</b></p></template><template v-else-if="at >= 0"><span>{{ labels[at] }}</span><b class="num">{{ lineTipValue(series[lead]?.values[at] ?? 0, unit) }}</b><small v-if="lead === 0 && g.shown.includes(1)">{{ series[1].name }} {{ lineTipValue(series[1].values[at] ?? 0, unit) }}</small></template></div></div><DataNote v-if="state.note" :error="error" :on-retry="onRetry" /></div>
</template>
