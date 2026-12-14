<script setup lang="ts">
import { computed, ref } from 'vue';
import { cellFromEvent, hideCellTip, markCell, showCellTip } from '@wucarson/amoebic-core/celltip';
import { HEAT_LEVELS, heatCellClass, heatCellText, heatColLabels, heatMax, heatWrapClass, type HeatCell } from '@wucarson/amoebic-core/heatmap';

/** 熱度格：越深越多，滑過顯示數量。規則在 core/heatmap.ts。 */
const props = withDefaults(defineProps<{
  /** 量什麼、哪段期間 */
  label: string;
  /** 一欄一欄由上往下排；日曆可用 calendarCells() 產生 */
  cells: HeatCell[];
  /** 每欄幾格（日曆 7） */
  rows?: number;
  rowLabels?: string[];
  /** 每欄的標籤（空字串＝不標） */
  colLabels?: string[];
  /** 最深那級的值（預設＝最大值） */
  max?: number;
  unit?: string;
  size?: 'md' | 'lg';
  /** 撐滿寬度（時段格） */
  fill?: boolean;
}>(), { rows: 7, rowLabels: () => [] });
const top = computed(() => props.max ?? heatMax(props.cells));
const ol = ref<HTMLOListElement>(), tip = ref<HTMLSpanElement>();
const over = (e: MouseEvent) => { const li = cellFromEvent(e, ol.value); if (li) { markCell(ol.value, li); showCellTip(tip.value, li); } };
const leave = () => { markCell(ol.value, null); hideCellTip(tip.value); };
</script>

<template>
  <div :class="heatWrapClass(size, fill)" :style="rows !== 7 ? { '--hm-rows': rows } : undefined"><div class="hm-g"><div class="hm-y" aria-hidden="true"><span v-for="i in rows" :key="i">{{ rowLabels[i - 1] ?? '' }}</span></div><div class="hm-s"><div class="hm-x" aria-hidden="true"><span v-for="x in heatColLabels(colLabels)" :key="x.col" :style="{ gridColumn: x.col }">{{ x.label }}</span></div><ol ref="ol" class="hm" :aria-label="label" @mouseover="over" @mouseleave="leave"><li v-for="(c, i) in cells" :key="i" :class="heatCellClass(c.value, top)"><span class="sr-t">{{ heatCellText(c, unit) }}</span></li></ol></div></div><div class="hm-lg" aria-hidden="true"><span>少</span><i v-for="l in HEAT_LEVELS" :key="l" :class="l ? 'l' + l : undefined"></i><span>多</span></div><span ref="tip" class="tt fix" aria-hidden="true"></span></div>
</template>
