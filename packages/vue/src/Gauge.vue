<script setup lang="ts">
import { computed, ref } from 'vue';
import { chartId } from '@wucarson/amoebic-core/chart';
import { GAUGE_WORDS, gaugeClass, gaugeDash, gaugeEnd, gaugeGradient, gaugeGeometry, gaugeNum, gaugeRound, gaugeText, gaugeTickClass, hasZones, zoneOf } from '@wucarson/amoebic-core/measure';
import { growValue } from '@wucarson/amoebic-core/motion';
import { useCount, useGrow } from './motion';
import type { StyleProp } from './util';

/** 儀表：240° 半環看目前值落在哪個區間；跨過門檻整個儀表換色，數字下方寫出狀態。規則在 core/measure.ts。 */
const p = withDefaults(defineProps<{
  /** 名稱（顯示在下方，也是讀屏名稱） */
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** 警告門檻（軌道上的小點；跨過整個儀表換警示色） */
  warn?: number;
  /** 危險門檻 */
  danger?: number;
  /** 單位，例：%、°C */
  unit?: string;
  /** 小數位數，預設 0（整數）；功率因數 0.92 給 2 */
  decimals?: number;
  /** 越大越好（電池電量、良率）：低於門檻才警告 */
  goodHigh?: boolean;
  /** sm：表格、側欄；lg：大螢幕的主角 */
  size?: 'sm' | 'md' | 'lg';
  /** 動態：第一次顯示時由下限長到目前值（數字跟著滾）；減少動態效果時不播 */
  animate?: boolean;
  style?: StyleProp;
}>(), { min: 0, max: 100, unit: '', decimals: 0 });
const phase = useGrow(p.animate);
const v = computed(() => growValue(phase.value, p.value, p.min));
const state = computed(() => hasZones(p.warn, p.danger));
const z = computed(() => zoneOf(p.value, p.warn, p.danger, p.goodHigh));
const g = computed(() => gaugeGeometry(p.min, p.max, p.warn, p.danger));
const e = computed(() => gaugeEnd(v.value, p.min, p.max));
const r = computed(() => gaugeRound(p.value, p.decimals));
const id = chartId('gg');
const num = ref<HTMLElement>();
useCount(num, () => r.value, () => p.animate, () => Math.round(p.min), () => p.decimals || undefined);
</script>

<template>
  <div :class="gaugeClass(z, size)" :style="style" role="meter" :aria-label="label" :aria-valuemin="min" :aria-valuemax="max" :aria-valuenow="r" :aria-valuetext="gaugeText(value, unit, z, decimals, state)"><div class="gg-c"><svg viewBox="0 0 120 100" aria-hidden="true"><defs v-html="gaugeGradient(id)" /><path class="gg-tr" :d="g.track" /><circle class="gg-h" :cx="e.cx" :cy="e.cy" r="10" /><path class="gg-v" :d="g.track" pathLength="100" :style="{ stroke: `url(#${id})`, strokeDasharray: gaugeDash(v, min, max) }" /><circle v-for="(t, k) in g.ticks" :key="k" :class="gaugeTickClass(v, t.at)" :cx="t.cx" :cy="t.cy" r="2.6" /><text :x="g.minAt.x" :y="g.minAt.y" text-anchor="middle">{{ min }}</text><text :x="g.maxAt.x" :y="g.maxAt.y" text-anchor="middle">{{ max }}</text></svg><div class="gg-m"><b ref="num" class="num">{{ gaugeNum(value, decimals) }}</b><small>{{ unit }}</small><em v-if="state" class="gg-s"><i v-for="w in GAUGE_WORDS" :key="w">{{ w }}</i></em></div></div><p class="gg-l">{{ label }}</p></div>
</template>
