<script lang="ts">
export interface LegendItem { name: string; icon?: string; style?: Record<string, string> }
</script>

<script setup lang="ts">
import { LEGEND_LABEL, legendLocked } from '@wucarson/amoebic-core/chart';

/** 圖例開關（堆疊圖、折線圖，內部用）：點一下隱藏或顯示那個系列，至少留一個；hover 給堆疊圖「只看那個系列」 */
defineProps<{
  items: LegendItem[];
  hidden: number[];
  /** 滑過的項目（堆疊圖用）；沒給就不淡化其他項 */
  hover?: number;
}>();
const emit = defineEmits<{ toggle: [i: number]; hover: [i: number] }>();
</script>

<template>
  <div class="lg" role="group" :aria-label="LEGEND_LABEL" @mouseleave="emit('hover', -1)"><button v-for="(x, i) in items" :key="x.name" type="button" v-bind="hover != null && hover >= 0 && hover !== i ? { class: 'off' } : {}":aria-pressed="!hidden.includes(i)" :aria-disabled="legendLocked(hidden, i, items.length) || undefined" @click="emit('toggle', i)" @mouseenter="emit('hover', i)"><i :class="x.icon" :style="x.style" />{{ x.name }}</button></div>
</template>
