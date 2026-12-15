<script setup lang="ts">
import { computed } from 'vue';
import { barClass, barKey, barLabel, barMax, barPeak, barStyle, barTitle, type ChartItem } from '@wucarson/amoebic-core/chart';
import { growValue } from '@wucarson/amoebic-core/motion';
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
  style?: StyleProp;
}>(), { unit: '' });
const m = computed(() => barMax(p.items, p.max));
const peak = computed(() => barPeak(p.items));
const phase = useGrow(p.animate);
</script>

<template>
  <div class="chart" :style="style"><div class="bars" role="img" :aria-label="barLabel(label, items, unit)"><div v-for="(x, k) in items" :key="x.label" :class="barClass(k === peak)" :style="barKey(k)" :title="barTitle(x, unit)"><div><i :style="barStyle(growValue(phase, x.value), m)" /></div>{{ x.label }}</div></div></div>
</template>
