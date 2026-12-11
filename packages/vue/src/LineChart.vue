<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { chartId, lineGeometry, lineIndexAt, lineKey, lineLabel, lineMax, lineTipPos, lineTipValue, type LineSeries } from '@wucarson/amoebic-core/chart';
import type { StyleProp } from './util';

/** 折線圖：看隨時間的趨勢，可疊一條比較虛線；滑鼠或方向鍵逐點看數值。規則在 core/chart.ts。 */
const p = withDefaults(defineProps<{
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  label: string;
  /** X 軸標籤（例：月份） */
  labels: string[];
  /** 第一個是主系列（實線＋面積）；第二個是比較用（虛線，例：去年） */
  series: LineSeries[];
  unit?: string;
  max?: number;
  /** 圖的高度（px），預設 220 */
  height?: number;
  style?: StyleProp;
}>(), { unit: '' });
const box = ref<HTMLDivElement>(), tip = ref<HTMLDivElement>();
const w = ref(0), h = ref(0), at = ref(-1), tipAt = ref('');
const id = chartId('lc');
let ro: ResizeObserver | undefined;
onMounted(() => { const el = box.value!; ro = new ResizeObserver(() => { w.value = el.clientWidth; h.value = el.clientHeight; }); ro.observe(el); });
onBeforeUnmount(() => ro?.disconnect());
const g = computed(() => lineGeometry(id, w.value, h.value, p.labels, p.series, lineMax(p.series, p.max)));
const main = computed(() => p.series[0]?.values ?? []);
const show = computed(() => at.value >= 0 && w.value > 0);
// 提示框量好尺寸後再定位
watch([at, g], async () => { if (at.value < 0) return; await nextTick(); const t = tip.value; if (t) tipAt.value = lineTipPos(g.value.x(at.value), g.value.y(main.value[at.value] ?? 0), t.offsetWidth, t.offsetHeight, w.value); });
const move = (e: MouseEvent) => { at.value = lineIndexAt(e.clientX - (e.currentTarget as HTMLElement).getBoundingClientRect().left, w.value, p.labels.length); };
const key = (e: KeyboardEvent) => { const k = lineKey(e.key, at.value < 0 ? 0 : at.value, p.labels.length); if (k !== null) { e.preventDefault(); at.value = k; } };
const onFocus = () => { if (at.value < 0) at.value = p.labels.length - 1; };
const hs = computed(() => (p.height ? { '--chart-h': p.height + 'px' } : {}));
</script>

<template>
  <div class="chart" :style="[style, hs]"><div v-if="series.length > 1" class="lg" aria-hidden="true"><span><i class="ln grd" />{{ series[0].name }}</span><span><i class="ln dsh" style="--c: var(--line-strong)" />{{ series[1].name }}</span></div><div ref="box" :class="['lc', { show }]" role="img" :aria-label="lineLabel(label, labels, series, unit)" tabindex="0" @mousemove="move" @mouseleave="at = -1" @focus="onFocus" @blur="at = -1" @keydown="key"><svg aria-hidden="true" :viewBox="w ? `0 0 ${w} ${h}` : undefined" v-html="g.svg" /><i class="lc-g" :style="show ? { transform: `translateX(${g.x(at)}px)` } : undefined" /><i class="lc-d" :style="show ? { transform: `translate(${g.x(at)}px, ${g.y(main[at] ?? 0)}px)` } : undefined" /><div ref="tip" class="lc-t" aria-hidden="true" :style="show ? { transform: tipAt } : undefined"><template v-if="at >= 0"><span>{{ labels[at] }}</span><b class="num">{{ lineTipValue(main[at] ?? 0, unit) }}</b><small v-if="series[1]">{{ series[1].name }} {{ lineTipValue(series[1].values[at] ?? 0, unit) }}</small></template></div></div></div>
</template>
