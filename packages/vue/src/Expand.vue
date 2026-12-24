<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { collapsedHeight, EXPAND_LESS, EXPAND_MORE, expandClass, expandStyle, slideHeight, watchOver } from '@wucarson/amoebic-core/expand';
import Icon from './Icon.vue';

/** 展開全文（v-model:open）：長文字先顯示幾行，超過才出現按鈕。內容放預設插槽。規則在 core/expand.ts。 */
const props = withDefaults(defineProps<{
  /** 先顯示幾行（預設 3） */
  lines?: number;
  open?: boolean;
  defaultOpen?: boolean;
  moreText?: string;
  lessText?: string;
}>(), { lines: undefined, open: undefined, moreText: EXPAND_MORE, lessText: EXPAND_LESS });
const emit = defineEmits<{ 'update:open': [boolean] }>();
const on = ref(props.open ?? props.defaultOpen), shown = ref(on.value), over = ref(false);
const root = ref<HTMLElement>(), c = ref<HTMLElement>(), id = useId();
watch(() => props.open, (o) => { if (o !== undefined) on.value = o; });
// shown：畫面上是否全部顯示（收合動畫跑完才截斷）
watch(on, async (o) => {
  const el = c.value!, h = el.getBoundingClientRect().height;
  if (!o) { slideHeight(el, h, collapsedHeight(root.value!, el), () => (shown.value = false)); return; }
  shown.value = true;
  await nextTick();
  el.getAnimations?.().forEach((a) => a.cancel());
  slideHeight(el, h, el.getBoundingClientRect().height);
});
let off: (() => void) | undefined;
onMounted(() => (off = watchOver(root.value!, c.value!, (x) => (over.value = x))));
onBeforeUnmount(() => off?.());
const toggle = () => { const n = !on.value; if (props.open === undefined) on.value = n; emit('update:open', n); };
</script>

<template>
  <div ref="root" :class="expandClass({ over, open: shown })" :style="expandStyle(lines)"><div :id="id" ref="c" class="xpd-c"><slot /></div><button type="button" class="xpd-b" :aria-expanded="on" :aria-controls="id" @click="toggle"><span>{{ on ? lessText : moreText }}</span><Icon name="chevronDown" /></button></div>
</template>
