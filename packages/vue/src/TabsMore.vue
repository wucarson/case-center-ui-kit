<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { onOutsidePointer } from '@wucarson/amoebic-core/dom';
import { focusFirstMenuItem, type MenuItem } from '@wucarson/amoebic-core/menu';
import { TABS_MORE, isTabsMoreOpenKey, tabsMoreLabel } from '@wucarson/amoebic-core/tabs';
import Icon from './Icon.vue';
import MenuPanel from './MenuPanel.vue';

/** 「更多」：收起放不下的頁籤（內部使用） */
defineProps<{ cls: string; items: MenuItem[]; count: number; tab: 0 | -1 }>();
const emit = defineEmits<{ key: [KeyboardEvent] }>();
const open = ref(false);
const root = ref<HTMLElement>();
const btn = ref<HTMLElement>();
let off: (() => void) | null = null;
const detach = () => { off?.(); off = null; };
watch(open, async (o) => {
  detach();
  if (!o) return;
  await nextTick();
  if (!root.value) return;
  off = onOutsidePointer(root.value, () => { open.value = false; });
  focusFirstMenuItem(root.value);
});
onBeforeUnmount(detach);
const close = () => { open.value = false; btn.value?.focus(); };
const onKey = (e: KeyboardEvent) => { if (isTabsMoreOpenKey(e.key)) { e.preventDefault(); open.value = true; } else emit('key', e); };
</script>

<template>
  <span ref="root" class="tab-more"><span ref="btn" :class="[cls, 'more']" role="tab" aria-selected="false" aria-haspopup="menu" :aria-expanded="open" :aria-label="tabsMoreLabel(count)" :tabindex="tab" @click="open = !open" @keydown="onKey">{{ TABS_MORE }}<b>{{ count }}</b><Icon name="chevronDown" /></span><MenuPanel v-if="open" :items="items" :aria-label="tabsMoreLabel(count)" @close="close" /></span>
</template>
