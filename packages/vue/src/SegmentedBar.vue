<script setup lang="ts">
import { legendDotStyle, segmentBarLabel, segmentStyle, segmentTotal, type BarSegment } from '@wucarson/amoebic-core/metrics';
import { growValue } from '@wucarson/amoebic-core/motion';
import MetricNum from './MetricNum.vue';
import { useGrow } from './motion';
import type { StyleProp } from './util';

/** 分段統計條：總數＋比例條＋圖例數字（顏色不是唯一資訊）。規則在 core/metrics.ts。 */
const p = withDefaults(defineProps<{
  segments: BarSegment[];
  /** 總數後的單位，例：「件工單」 */
  unit?: string;
  /** 動態：第一次顯示時比例條由 0 長出來、數字從 0 滾上來，之後數字變動時滾動更新 */
  animate?: boolean;
  style?: StyleProp;
}>(), { unit: '件' });
const phase = useGrow(p.animate);
</script>

<template>
  <div class="sb" :style="style"><div class="sb-h"><MetricNum :value="segmentTotal(segments)" :animate="animate" /><span>{{ unit }}</span></div><div class="sb-b" role="img" :aria-label="segmentBarLabel(segments, unit)"><i v-for="(s, i) in segments" :key="s.label" :style="segmentStyle({ ...s, value: growValue(phase, s.value) }, i)" /></div><div class="sb-l"><span v-for="(s, i) in segments" :key="s.label"><i :style="legendDotStyle(s, i)" />{{ s.label }}<MetricNum :value="s.value" :animate="animate" /></span></div></div>
</template>
