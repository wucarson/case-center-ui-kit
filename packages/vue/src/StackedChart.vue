<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  barKey, fmtNum, fmtShort, legendStyle, stackAxisMax, stackBarStyle, stackClass, stackColClass, stackLabel, stackMax, stackPeak, stackSegStyle, stackShown, stackTicks, stackTotals, toggleHidden, type ChartSeries, type StackValueLabels,
} from '@wucarson/amoebic-core/chart';
import { growValue } from '@wucarson/amoebic-core/motion';
import ChartLegend from './ChartLegend.vue';
import { dataState, seriesEmpty } from '@wucarson/amoebic-core/state';
import DataBlank from './DataBlank.vue';
import DataNote from './DataNote.vue';
import { useGrow } from './motion';
import type { StyleProp } from './util';

/** 堆疊圖：同時看總量與各系列組成；滑過圖例只看那個系列，點圖例隱藏或顯示。規則在 core/chart.ts。 */
const p = withDefaults(defineProps<{
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  label: string;
  /** 類別（每根長條一個） */
  labels: string[];
  /** 2–4 個系列（每根長條的分段） */
  series: ChartSeries[];
  unit?: string;
  max?: number;
  /** 頂端數字：all＝每根都寫（預設）；peak＝只寫最高的一根，其他滑過才出現（類別多、長條窄時用，例：一個月 31 天） */
  valueLabels?: StackValueLabels;
  /** 高度（px），預設 130；同一列卡片要等高時用 */
  height?: number;
  /** 動態：第一次顯示時由 0 長出來；減少動態效果時不播 */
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
}>(), { unit: '', valueLabels: 'all' });
const on = ref(-1);
const hs = computed(() => (p.height ? { '--chart-h': p.height + 'px' } : {}));
const hidden = ref<number[]>([]);
const vis = computed(() => stackShown(p.series, hidden.value));
const peak = computed(() => p.valueLabels === 'peak');
// peak：左邊有縱軸，上限取 3 等分好讀的數
const m = computed(() => (peak.value ? stackAxisMax(p.labels, vis.value, p.max) : stackMax(p.labels, vis.value, p.max)));
const tot = computed(() => stackTotals(p.labels, vis.value));
const top = computed(() => stackPeak(tot.value));
const legend = computed(() => p.series.map((s, i) => ({ name: s.name, style: legendStyle(i, s.color) })));
const aria = computed(() => stackLabel(p.label, p.labels, vis.value.filter((_, i) => !hidden.value.includes(i)), p.unit));
const toggle = (i: number) => { hidden.value = toggleHidden(hidden.value, i, p.series.length); };
const state = computed(() => dataState({ loading: p.loading, error: p.error, emptyText: p.emptyText, empty: seriesEmpty(p.labels, p.series) }));
const phase = useGrow(p.animate, () => state.value.view === 'ready');
</script>

<template>
  <div class="chart" :aria-busy="loading || undefined" :style="[hs, style]"><ChartLegend :items="legend" :hidden="hidden" :hover="on" @toggle="toggle" @hover="on = $event" /><i v-if="state.busy" class="dst-l" aria-hidden="true" /><DataBlank v-if="state.view !== 'ready'" kind="stack" :state="state" :error="error" :empty-text="emptyText" :on-retry="onRetry" /><div v-else :class="stackClass(on >= 0, valueLabels)" role="img" :aria-label="aria"><div v-if="peak" class="stk-y" aria-hidden="true"><b v-if="unit">{{ unit }}</b><span v-for="(v, t) in stackTicks(m)" :key="t"><em>{{ fmtNum(v) }}</em><small>{{ fmtShort(v) }}</small></span></div><div v-for="(l, k) in labels" :key="l" :class="stackColClass(peak && k === top)" :style="barKey(k)"><div class="stk-p"><div class="stk-bar" :style="stackBarStyle(growValue(phase, tot[k]), m)"><b class="num">{{ fmtNum(tot[k]) }}</b><i v-for="(s, i) in vis" :key="s.name" :class="{ on: on === i, hid: hidden.includes(i) }" :style="stackSegStyle(s, i, k)" /></div></div><span>{{ l }}</span></div></div><DataNote v-if="state.note" :error="error" :on-retry="onRetry" /></div>
</template>
