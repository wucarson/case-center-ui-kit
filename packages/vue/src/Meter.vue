<script setup lang="ts">
import { computed } from 'vue';
import { blockStyle, meterFill, meterState, meterTick, type MeterVariant } from '@wucarson/amoebic-core/measure';
import { growValue } from '@wucarson/amoebic-core/motion';
import { useGrow } from './motion';
import type { StyleProp } from './util';

/** 量表：橫條顯示數值在已知範圍內的位置；門檻刻在軌道上，跨過時換色並寫出狀態。規則在 core/measure.ts。 */
const p = withDefaults(defineProps<{
  /** 名稱（左上，也是讀屏名稱） */
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** 警告門檻（軌道上的刻線） */
  warn?: number;
  /** 危險門檻 */
  danger?: number;
  /** 單位，預設 % */
  unit?: string;
  /** 樣式：bar＝連續橫條（預設）；blocks＝10 格方塊、一格 10%；steps＝分段等級 */
  variant?: MeterVariant;
  /** 分段版：格數（訊號、強度等級），value 是亮幾格；給了就是分段版 */
  steps?: number;
  /** 越大越好（分段版預設是） */
  goodHigh?: boolean;
  /** 固定小數位數；不給最多 1 位 */
  decimals?: number;
  /** 三個區間的文字，預設：正常／偏高／過高（goodHigh：正常／偏低／過低；分段版：良好／普通／微弱） */
  words?: string[];
  /** 動態：第一次顯示時橫條由下限長到目前值；減少動態效果時不播 */
  animate?: boolean;
  style?: StyleProp;
}>(), { goodHigh: undefined });
const phase = useGrow(p.animate);
const m = computed(() => meterState({ value: p.value, min: p.min, max: p.max, warn: p.warn, danger: p.danger, unit: p.unit, variant: p.variant, steps: p.steps, goodHigh: p.goodHigh, decimals: p.decimals, words: p.words }));
</script>

<template>
  <div :class="m.cls" :style="style" role="meter" :aria-label="label" :aria-valuemin="m.min" :aria-valuemax="m.max" :aria-valuenow="value" :aria-valuetext="m.valuetext"><span>{{ label }}</span><b><em v-if="m.words.length" class="mt-s"><i v-for="w in m.words" :key="w">{{ w }}</i></em><i class="num">{{ m.text }}</i></b><div v-if="m.cells" :class="m.steps ? 'mt-b steps' : 'mt-b blocks'"><i v-for="j in m.cells" :key="j" :class="j <= m.on ? 'on' : undefined" :style="m.steps ? undefined : blockStyle(j - 1)" /></div><div v-else class="mt-b" :style="meterFill(growValue(phase, value, m.min), m.min, m.max)"><i /><u v-if="m.warn != null" :style="meterTick(m.warn, m.min, m.max)" /><u v-if="m.danger != null" :style="meterTick(m.danger, m.min, m.max)" /></div></div>
</template>
