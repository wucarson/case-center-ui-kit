<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, onUpdated, ref, watch } from 'vue';
import { TOOLTIP_DELAY, TooltipControl, tooltipClass, tooltipId, tooltipPlace, tooltipTrigger, type TooltipSide } from '@wucarson/amoebic-core/tooltip';
import type { StyleProp } from './util';

/**
 * 提示：停留 0.5 秒出現、移到隔壁免等、Esc 只關提示；觸發元素放預設插槽，自動加 aria-describedby。規則在 core/tooltip.ts。
 *   <Tooltip label="搜尋" shortcut="/"><Button variant="outline" icon="search" aria-label="搜尋" /></Tooltip>
 */
const props = withDefaults(defineProps<{
  /** 提示文字：只寫幾個字 */
  label: string;
  /** 快捷鍵（選用），例：/、F */
  shortcut?: string;
  /** 偏好的位置：頁首工具列用 bottom；放不下時自動換邊 */
  side?: TooltipSide;
  /** 停留多久出現（ms，預設 500） */
  delay?: number;
  /** 一開始就顯示（展示、截圖用） */
  defaultOpen?: boolean;
  style?: StyleProp;
}>(), { side: 'top', delay: TOOLTIP_DELAY });
const open = ref(!!props.defaultOpen);
const now = ref(false);
const below = ref(false);
const dx = ref(0);
let auto = false;   // 由操作打開才自動換邊；defaultOpen 照 side
const ctl = new TooltipControl((o, n) => { auto = true; open.value = o; now.value = n; }, props.delay);
if (props.defaultOpen) ctl.open = true;
watch(() => props.delay, (d) => { ctl.delay = d; });
const wrap = ref<HTMLElement>();
const tip = ref<HTMLElement>();
const id = tooltipId();
const link = () => tooltipTrigger(wrap.value, id);
const place = () => {
  const t = link();
  if (!auto) { below.value = props.side === 'bottom'; dx.value = 0; return; }
  if (!open.value || !t || !tip.value) return;
  const p = tooltipPlace(t.getBoundingClientRect(), tip.value.offsetWidth, tip.value.offsetHeight, props.side);
  below.value = p.below; dx.value = p.dx;
};
onMounted(() => { link(); place(); });
onUpdated(link);
watch([open, () => props.side], async () => { await nextTick(); place(); });
onBeforeUnmount(() => ctl.dispose());
</script>

<template>
  <span ref="wrap" class="tt-w" :style="style" @pointerenter="ctl.enter($event.pointerType)" @pointerleave="ctl.leave()" @pointerdown="ctl.down($event.pointerType)" @pointerup="ctl.up($event.pointerType)" @focusin="ctl.focus($event.target)" @focusout="ctl.blur()"><slot /><span :id="id" ref="tip" :class="tooltipClass(open, now, below)" role="tooltip" :style="dx ? { '--dx': dx + 'px' } : undefined">{{ label }}<kbd v-if="shortcut">{{ shortcut }}</kbd></span></span>
</template>
