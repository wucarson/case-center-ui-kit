<script setup lang="ts">
import { computed, ref } from 'vue';
import { chartId, fmtNum, legendStyle, pieGradient, pieLabel, pieSlices, pieSliceStyle, pieTotal, type PieItem } from '@wucarson/amoebic-core/chart';
import { growEnter } from '@wucarson/amoebic-core/motion';
import { useGrow } from './motion';
import type { StyleProp } from './util';

/** 圓餅圖（環狀）：整體的組成比例，中央顯示總數；滑過或聚焦一段，中央改顯示佔比。規則在 core/chart.ts。 */
const p = withDefaults(defineProps<{
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  label: string;
  /** 2–5 個部分 */
  items: PieItem[];
  unit?: string;
  /** 中央總數下方的說明，例：總工時 */
  totalLabel?: string;
  /** 動態：第一次顯示時圓餅轉開；減少動態效果時不播 */
  animate?: boolean;
  style?: StyleProp;
}>(), { unit: '', totalLabel: '總計' });
const on = ref(-1);
const phase = useGrow(p.animate);
const id = chartId('pie');
const slices = computed(() => pieSlices(p.items));
const defs = computed(() => `<defs>${slices.value.map((s, k) => pieGradient(id, s, k)).join('')}</defs>`);
</script>

<template>
  <div class="chart" :style="style"><div :class="['pie', { focus: on >= 0 }]"><div :class="['pie-c', { enter: growEnter(phase) }]" role="img" :aria-label="pieLabel(label, items, unit)"><svg viewBox="0 0 120 120" aria-hidden="true"><g v-html="defs" /><path v-for="(s, k) in slices" :key="k" :class="['sg', { on: on === k }]" :d="s.d" :fill="`url(#${id}-${k})`" :style="pieSliceStyle(s, on === k)" @mouseenter="on = k" @mouseleave="on = -1" /></svg><div class="pie-m" aria-hidden="true"><b class="num">{{ on >= 0 ? slices[on].pct + '%' : fmtNum(pieTotal(items)) }}</b><small>{{ on >= 0 ? items[on].label : totalLabel }}</small></div></div><div class="pie-l"><div v-for="(x, k) in items" :key="x.label" :class="['pie-r', { on: on === k }]" tabindex="0" @mouseenter="on = k" @mouseleave="on = -1" @focus="on = k" @blur="on = -1"><i :style="legendStyle(k, slices[k].color)" /><span>{{ x.label }}</span><b>{{ fmtNum(x.value) }}</b><em>{{ slices[k].pct }}%</em></div></div></div></div>
</template>
