<script setup lang="ts">
import { ref } from 'vue';
import { cellFromEvent, hideCellTip, markCell, showCellTip } from '@wucarson/amoebic-core/celltip';
import { uptimeClass, uptimeDayClass, uptimeDayText, uptimeLabel, type UptimeDay } from '@wucarson/amoebic-core/uptime';

/** 運作狀況條：一天一根，滑過顯示那天的狀況。規則在 core/uptime.ts。 */
withDefaults(defineProps<{
  /** 服務名稱 */
  label: string;
  /** 由舊到新，一天一筆 */
  days: UptimeDay[];
  /** 文字摘要（例：可用率 99.92%・目前正常） */
  summary: string;
  /** sm：放在表格列裡（高 16px） */
  size?: 'sm' | 'md';
  /** 顯示頭尾日期 */
  showRange?: boolean;
}>(), { showRange: true });
const ol = ref<HTMLOListElement>(), tip = ref<HTMLSpanElement>();
const over = (e: MouseEvent) => { const li = cellFromEvent(e, ol.value); if (li) { markCell(ol.value, li); showCellTip(tip.value, li); } };
const leave = () => { markCell(ol.value, null); hideCellTip(tip.value); };
</script>

<template>
  <div class="upt-w"><div class="upt-h"><b>{{ label }}</b><span>{{ summary }}</span></div><ol ref="ol" :class="uptimeClass(size)" :aria-label="uptimeLabel(label, days.length)" @mouseover="over" @mouseleave="leave"><li v-for="(d, i) in days" :key="i" :class="uptimeDayClass(d)"><span class="sr-t">{{ uptimeDayText(d) }}</span></li></ol><div v-if="showRange" class="upt-f" aria-hidden="true"><span>{{ days.length }} 天前</span><span>今天</span></div><span ref="tip" class="tt fix" aria-hidden="true"></span></div>
</template>
