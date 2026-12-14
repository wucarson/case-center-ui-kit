<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { drawerClass, drawerKey, drawerOverlayStyle, drawerTitleId, focusDrawer, lockScroll, type DrawerSide } from '@wucarson/amoebic-core/drawer';
import Button from './Button.vue';

/**
 * 側邊抽屜：看詳情、填篩選，不離開目前頁面。Esc、點遮罩關閉；焦點留在抽屜裡。規則在 core/drawer.ts。
 *   <Drawer v-model:open="open" title="D-0998">…<template #footer>…</template></Drawer>
 */
defineOptions({ inheritAttrs: false });
const props = defineProps<{
  open: boolean;
  title: string;
  side?: DrawerSide;
  /** 畫在原地、不浮起（展示、文件用；外層要給高度） */
  inline?: boolean;
}>();
const emit = defineEmits<{ 'update:open': [boolean]; close: [] }>();
const panel = ref<HTMLElement>();
const titleId = drawerTitleId();
const close = () => { emit('update:open', false); emit('close'); };
let prev: HTMLElement | null = null, unlock: (() => void) | null = null;
watch(() => props.open, async (o) => {
  if (props.inline) return;
  if (o) { prev = document.activeElement as HTMLElement | null; unlock = lockScroll(); await nextTick(); focusDrawer(panel.value); }
  else if (unlock) { unlock(); unlock = null; prev?.focus?.(); }
}, { immediate: true });
onBeforeUnmount(() => unlock?.());
const onKey = (e: KeyboardEvent) => { if ((!props.inline || e.key === 'Escape') && drawerKey(panel.value, e, close)) e.preventDefault(); };
</script>

<template>
  <Teleport to="body" :disabled="inline"><div v-bind="$attrs" :class="drawerClass(open, side)" :style="inline ? undefined : drawerOverlayStyle(open)"><i class="dw-bd" @click="close" /><div ref="panel" class="dw-p" role="dialog" :aria-modal="!inline || undefined" :aria-labelledby="titleId" @keydown="onKey"><div class="dw-h"><h2 :id="titleId">{{ title }}</h2><Button variant="ghost" icon="x" aria-label="關閉" @click="close" /></div><div class="dw-b"><slot /></div><div v-if="$slots.footer" class="dw-f"><slot name="footer" /></div></div></div></Teleport>
</template>
