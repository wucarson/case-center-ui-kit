<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { NO_EDGES, scrollAreaClass, scrollAreaStyle, scrollViewClass, watchScrollEdges, type ScrollDirection } from '@wucarson/amoebic-core/scroll';

/** 捲動區：原生捲動，還有內容的那一端淡出；內容超出才可用鍵盤聚焦。內容放預設插槽。規則在 core/scroll.ts。 */
const props = withDefaults(defineProps<{
  /** 區域名稱（讀屏），例：即時告警 */
  label: string;
  /** 最大高度（數字＝px）；內容超過才捲動 */
  height?: number | string;
  direction?: ScrollDirection;
}>(), { height: undefined, direction: 'vertical' });
const view = ref<HTMLElement>(), e = ref(NO_EDGES);
let off: (() => void) | undefined;
const start = () => { off?.(); off = watchScrollEdges(view.value!, props.direction, (x) => (e.value = x)); };
onMounted(start);
watch(() => props.direction, start);
onBeforeUnmount(() => off?.());
</script>

<template>
  <div :class="scrollAreaClass(direction)" :style="scrollAreaStyle(height)"><div ref="view" :class="scrollViewClass(e)" role="region" :tabindex="e.over ? 0 : undefined" :aria-label="label"><slot /></div></div>
</template>
