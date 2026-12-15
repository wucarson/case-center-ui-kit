<script setup lang="ts">
import { computed } from 'vue';
import { chartId } from '@wucarson/amoebic-core/chart';
import { SPARK_H, sparkClass, sparkGeometry, sparkGradient, sparkLabel, type Tone } from '@wucarson/amoebic-core/measure';
import { growEnter } from '@wucarson/amoebic-core/motion';
import { useGrow } from './motion';
import type { StyleProp } from './util';

/** 迷你趨勢線：沒有座標軸的小折線，放在表格、清單、統計卡或句子裡看走勢。規則在 core/measure.ts。 */
const p = withDefaults(defineProps<{
  /** 數值（舊→新），8–30 個點 */
  values: number[];
  /** 單獨使用時給名稱：讀屏念出走勢與目前值；旁邊已有數字時不給（讀屏略過） */
  label?: string;
  /** 讀屏念目前值用的單位 */
  unit?: string;
  /** 縱軸範圍；沒給依資料自動留邊 */
  min?: number;
  max?: number;
  /** 門檻（灰色虛線） */
  threshold?: number;
  /** 基準線（灰色點線）：平均、目標、上期 */
  baseline?: number;
  /** 線色：ok／warn／bad；預設主色 */
  tone?: Tone;
  /** sm：放在句子裡 */
  size?: 'sm' | 'md';
  /** 動態：第一次顯示時由左往右畫出；減少動態效果時不播 */
  animate?: boolean;
  style?: StyleProp;
}>(), { unit: '' });
const phase = useGrow(p.animate);
const id = chartId('spk');
const g = computed(() => sparkGeometry(p.values, { min: p.min, max: p.max, threshold: p.threshold, baseline: p.baseline }));
const a11y = computed(() => (p.label ? { role: 'img', 'aria-label': sparkLabel(p.label, p.values, p.unit) } : { 'aria-hidden': 'true' }));
</script>

<template>
  <component :is="size === 'sm' ? 'span' : 'div'" :class="[sparkClass(tone, size), { enter: growEnter(phase) }]" :style="style" v-bind="a11y"><svg :viewBox="`0 0 100 ${SPARK_H}`" preserveAspectRatio="none" aria-hidden="true"><defs v-html="sparkGradient(id)" /><line v-if="g.th != null" class="spk-th" x1="0" x2="100" :y1="g.th" :y2="g.th" /><line v-if="g.base != null" class="spk-bl" x1="0" x2="100" :y1="g.base" :y2="g.base" /><g><path :fill="`url(#${id})`" :d="g.area" /><path class="spk-l" :d="g.line" /></g></svg><i class="spk-d" :style="{ top: g.dotTop }" /></component>
</template>
