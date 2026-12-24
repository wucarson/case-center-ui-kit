<script setup lang="ts">
import { computed } from 'vue';
import { barClass, barKey, barLabel, barMax, barPeak, barStyle, barTitle, type ChartItem } from '@wucarson/amoebic-core/chart';
import { growValue } from '@wucarson/amoebic-core/motion';
import { dataState } from '@wucarson/amoebic-core/state';
import DataBlank from './DataBlank.vue';
import DataNote from './DataNote.vue';
import { useGrow } from './motion';
import type { StyleProp } from './util';

/** 長條圖：比較各類別的數量，最高的一根用主色；滑過顯示數值。規則在 core/chart.ts。 */
const p = withDefaults(defineProps<{
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  label: string;
  /** 3–12 個類別 */
  items: ChartItem[];
  /** 數值單位，例：件、小時 */
  unit?: string;
  /** 長條的上限；沒給用最大值 */
  max?: number;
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
}>(), { unit: '' });
const m = computed(() => barMax(p.items, p.max));
const peak = computed(() => barPeak(p.items));
const state = computed(() => dataState({ loading: p.loading, error: p.error, emptyText: p.emptyText, empty: !p.items.length }));
const phase = useGrow(p.animate, () => state.value.view === 'ready');
</script>

<template>
  <div class="chart" :aria-busy="loading || undefined" :style="style"><i v-if="state.busy" class="dst-l" aria-hidden="true" /><DataBlank v-if="state.view !== 'ready'" kind="bar" :state="state" :error="error" :empty-text="emptyText" :on-retry="onRetry" /><div v-else class="bars" role="img" :aria-label="barLabel(label, items, unit)"><div v-for="(x, k) in items" :key="x.label" :class="barClass(k === peak)" :style="barKey(k)" :title="barTitle(x, unit)"><div><i :style="barStyle(growValue(phase, x.value), m)" /></div>{{ x.label }}</div></div><DataNote v-if="state.note" :error="error" :on-retry="onRetry" /></div>
</template>
