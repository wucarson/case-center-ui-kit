<script setup lang="ts">
import { computed, ref } from 'vue';
import { barKey, fmtNum, legendStyle, stackBarStyle, stackLabel, stackMax, stackSegStyle, stackTotals, type ChartSeries } from '@wucarson/amoebic-core/chart';
import type { StyleProp } from './util';

/** 堆疊圖：同時看總量與各系列組成；滑過圖例只看那個系列。規則在 core/chart.ts。 */
const p = withDefaults(defineProps<{
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  label: string;
  /** 類別（每根長條一個） */
  labels: string[];
  /** 2–4 個系列（每根長條的分段） */
  series: ChartSeries[];
  unit?: string;
  max?: number;
  style?: StyleProp;
}>(), { unit: '' });
const on = ref(-1);
const m = computed(() => stackMax(p.labels, p.series, p.max));
const tot = computed(() => stackTotals(p.labels, p.series));
</script>

<template>
  <div class="chart" :style="style"><div class="lg" aria-hidden="true" @mouseleave="on = -1"><span v-for="(s, i) in series" :key="s.name" :class="{ off: on >= 0 && on !== i }" @mouseenter="on = i"><i :style="legendStyle(i, s.color)" />{{ s.name }}</span></div><div :class="['stk', { focus: on >= 0 }]" role="img" :aria-label="stackLabel(label, labels, series, unit)"><div v-for="(l, k) in labels" :key="l" class="stk-c" :style="barKey(k)"><div class="stk-p"><div class="stk-bar" :style="stackBarStyle(tot[k], m)"><b class="num">{{ fmtNum(tot[k]) }}</b><i v-for="(s, i) in series" :key="s.name" :class="{ on: on === i }" :style="stackSegStyle(s, i, k)" /></div></div><span>{{ l }}</span></div></div></div>
</template>
