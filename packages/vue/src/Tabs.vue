<script setup lang="ts">
import { computed, ref } from 'vue';
import { focusNth } from '@wucarson/amoebic-core/choice';
import { focusSelectedTab, tabClass, tabsMoreItems, tabsNext, tabsRootClass } from '@wucarson/amoebic-core/tabs';
import TabsMore from './TabsMore.vue';
import { useTabsFit } from './tabsFit';
import type { StyleProp } from './util';

/** 頁籤：同一頁內切換平行內容，可帶數量。左右鍵切換、Home／End 跳頭尾；放不下的收進「更多」。v-model:value（選中的 key）。規則在 core/tabs.ts。 */
const props = defineProps<{
  /** count：有意義才給（「全部」通常不給） */
  tabs: { key: string; label: string; count?: number }[];
  value: string;
  style?: StyleProp;
}>();
const emit = defineEmits<{ 'update:value': [string] }>();
const root = ref<HTMLElement>();
const sel = computed(() => props.tabs.findIndex((t) => t.key === props.value));
const starts = computed(() => props.tabs.map(() => false));
const fit = useTabsFit(root, () => ({ sel: sel.value, starts: starts.value }));
const onKey = (e: KeyboardEvent, i: number) => {
  const j = tabsNext(e.key, i, props.tabs.length, fit.value);
  if (j < 0) return;
  e.preventDefault();
  if (j < props.tabs.length) emit('update:value', props.tabs[j].key);
  if (root.value) focusNth(root.value, '[role="tab"]', j);
};
const pick = (key: string) => { emit('update:value', key); if (root.value) focusSelectedTab(root.value); };
</script>

<template>
  <div ref="root" :class="['tabs', tabsRootClass(fit)]" :style="style" role="tablist"><span v-for="(t, i) in tabs" :key="t.key" :class="tabClass(t.key === value, fit?.hidden.includes(i))" role="tab" :aria-selected="t.key === value" :tabindex="t.key === value ? 0 : -1" @click="emit('update:value', t.key)" @keydown="onKey($event, i)">{{ t.label }}<b v-if="t.count != null">{{ t.count }}</b></span><TabsMore v-if="fit" cls="tab" :items="tabsMoreItems(tabs, fit, starts, pick)" :count="fit.hidden.length" :tab="sel < 0 ? 0 : -1" @key="onKey($event, tabs.length)" /></div>
</template>
