<script setup lang="ts">
import { computed, ref } from 'vue';
import { chartId, fmtNum, legendStyle, pieGradient, pieLabel, pieSlices, pieSliceStyle, pieTotal, type PieItem } from '@wucarson/amoebic-core/chart';
import { growEnter } from '@wucarson/amoebic-core/motion';
import { dataState } from '@wucarson/amoebic-core/state';
import DataBlank from './DataBlank.vue';
import DataNote from './DataNote.vue';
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
  /** 載入中：還沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 */
  loading?: boolean;
  /** 載入失敗：true 或說明文字。已有資料時保留資料，下方加一行提示 */
  error?: boolean | string;
  /** 沒有資料時的文字，預設「目前沒有資料」；空字串＝不顯示空狀態 */
  emptyText?: string;
  /** 按「重試」（@retry）；沒給就不顯示按鈕 */
  onRetry?: () => void;
  style?: StyleProp;
}>(), { unit: '', totalLabel: '總計' });
const on = ref(-1);
const state = computed(() => dataState({ loading: p.loading, error: p.error, emptyText: p.emptyText, empty: !p.items.length }));
const phase = useGrow(p.animate, () => state.value.view === 'ready');
const id = chartId('pie');
const slices = computed(() => pieSlices(p.items));
const defs = computed(() => `<defs>${slices.value.map((s, k) => pieGradient(id, s, k)).join('')}</defs>`);
</script>

<template>
  <div class="chart" :aria-busy="loading || undefined" :style="style"><i v-if="state.busy" class="dst-l" aria-hidden="true" /><DataBlank v-if="state.view !== 'ready'" kind="pie" :state="state" :error="error" :empty-text="emptyText" :on-retry="onRetry" /><div v-else :class="['pie', { focus: on >= 0 }]"><div :class="['pie-c', { enter: growEnter(phase) }]" role="img" :aria-label="pieLabel(label, items, unit)"><svg viewBox="0 0 120 120" aria-hidden="true"><g v-html="defs" /><path v-for="(s, k) in slices" :key="k" :class="['sg', { on: on === k }]" :d="s.d" :fill="`url(#${id}-${k})`" :style="pieSliceStyle(s, on === k)" @mouseenter="on = k" @mouseleave="on = -1" /></svg><div class="pie-m" aria-hidden="true"><b class="num">{{ on >= 0 ? slices[on].pct + '%' : fmtNum(pieTotal(items)) }}</b><small>{{ on >= 0 ? items[on].label : totalLabel }}</small></div></div><div class="pie-l"><div v-for="(x, k) in items" :key="x.label" :class="['pie-r', { on: on === k }]" tabindex="0" @mouseenter="on = k" @mouseleave="on = -1" @focus="on = k" @blur="on = -1"><i :style="legendStyle(k, slices[k].color)" /><span>{{ x.label }}</span><b>{{ fmtNum(x.value) }}</b><em>{{ slices[k].pct }}%</em></div></div></div><DataNote v-if="state.note" :error="error" :on-retry="onRetry" /></div>
</template>
