<script setup lang="ts">
import { fmtNum } from '@wucarson/amoebic-core/chart';
import { DELTA_ARROW, DELTA_PT, deltaClass, deltaLabel, deltaText, targetPct, targetStyle, trendStatsStyle, type TrendStat } from '@wucarson/amoebic-core/measure';
import MetricNum from './MetricNum.vue';
import Sparkline from './Sparkline.vue';
import Icon from './Icon.vue';
import type { StyleProp } from './util';

/** 趨勢統計卡：數字＋和前期比較的變化（箭頭＝增減、顏色＝好壞）＋迷你趨勢線或目標進度。規則在 core/measure.ts。 */
defineProps<{
  /** 2–4 個數字；每個可加變化（delta）、近期走勢（trend）或目標（target） */
  items: TrendStat[];
  /** 動態：第一次顯示時數字從 0 滾上來（趨勢線由左往右畫出），之後數字變動時滾動更新 */
  animate?: boolean;
  style?: StyleProp;
}>();
</script>

<template>
  <div class="stats" role="list" :style="[trendStatsStyle(items.length), style as any]"><div v-for="s in items" :key="s.label" class="stat" role="listitem"><span>{{ s.label }}</span><div class="st-m"><p><MetricNum :value="s.value" :animate="animate" /><small v-if="s.unit">{{ s.unit }}</small></p><Sparkline v-if="s.trend && s.target == null" :values="s.trend" :baseline="s.baseline" :animate="animate" /></div><p v-if="s.delta != null" class="st-dr"><strong :class="deltaClass(s.delta, s.better)" aria-hidden="true"><svg viewBox="0 0 10 10" aria-hidden="true" v-html="DELTA_ARROW" /><i class="num">{{ deltaText(s.delta, s.deltaUnit) }}</i><i v-if="s.deltaUnit === 'pt'">{{ DELTA_PT }}</i></strong><em aria-hidden="true">{{ s.compare ?? '較昨日' }}</em><em class="st-sr">{{ deltaLabel(s.delta, s.better, s.compare, s.deltaUnit) }}</em></p><div v-if="s.target != null" class="st-t" :style="targetStyle(s.value, s.target)"><i /><p class="st-tc"><strong class="num">{{ targetPct(s.value, s.target) }}%</strong><em>已達成</em><em class="r">目標</em><strong class="num">{{ fmtNum(s.target) }}</strong></p></div><i v-if="s.icon" class="st-ic" aria-hidden="true"><Icon :name="s.icon" /></i></div></div>
</template>
