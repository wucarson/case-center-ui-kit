<script setup lang="ts">
import { statClass, statsClass, statsStyle, type StatItem } from '@wucarson/amoebic-core/metrics';
import MetricNum from './MetricNum.vue';
import Icon from './Icon.vue';
import type { StyleProp } from './util';

/** 統計卡：一列重點數字；第一個常設為重點（hot，主色）。規則在 core/metrics.ts。 */
defineProps<{
  /** 2–4 個重點數字 */
  items: StatItem[];
  /** 動態：第一次顯示時數字從 0 滾上來（趨勢線由左往右畫出），之後數字變動時滾動更新 */
  animate?: boolean;
  /** 第一張是總數、後面是組成：放不下一排時總數佔滿一列，組成在下面並排（建議 3 張） */
  lead?: boolean;
  style?: StyleProp;
}>();
</script>

<template>
  <div :class="statsClass(lead)" role="list" :style="[statsStyle(items.length), style as any]"><div v-for="s in items" :key="s.label" :class="statClass(s.hot)" role="listitem"><span>{{ s.label }}</span><MetricNum :value="s.value" :animate="animate" /><small v-if="s.unit">{{ s.unit }}</small><i v-if="s.icon" class="st-ic" aria-hidden="true"><Icon :name="s.icon" /></i></div></div>
</template>
