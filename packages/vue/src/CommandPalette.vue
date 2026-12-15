<script setup lang="ts">
import { computed, h, type FunctionalComponent, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { COMMAND_TEXT, commandEmpty, filterCommands, firstEnabled, flatCommands, isHotkey, moveActive, type CommandGroup, type CommandItem } from '@wucarson/amoebic-core/command';
import { highlightParts, markClass } from '@wucarson/amoebic-core/mark';
import Icon from './Icon.vue';
import Kbd from './Kbd.vue';

/** 指令面板：⌘K／Ctrl+K 搜尋頁面、案件、動作並直接執行（v-model:open）。規則在 core/command.ts。 */
const props = withDefaults(defineProps<{
  groups: CommandGroup[];
  /** 最近使用：還沒輸入時列在最前面 */
  recent?: CommandItem[];
  open?: boolean;
  /** 快捷鍵（預設 mod+k：Mac ⌘K、其他 Ctrl+K）；false＝不綁 */
  hotkey?: string | false;
  /** 直接放在頁面裡（不是對話框） */
  inline?: boolean;
  /** 一開始輸入框裡的字 */
  defaultQuery?: string;
  /** 遠端搜尋：有綁 @search 時不在本地篩選，groups 就是結果 */
  remote?: boolean;
  loading?: boolean;
  /** 找不到時的第二行說明 */
  emptyText?: string;
  /** 底部的按鍵說明 */
  footer?: boolean;
  /** 快捷鍵用 Mac 符號（預設依系統） */
  mac?: boolean;
}>(), { open: undefined, hotkey: 'mod+k', defaultQuery: '', emptyText: COMMAND_TEXT.emptyHint, footer: true, mac: undefined });
const emit = defineEmits<{ 'update:open': [boolean]; select: [CommandItem]; search: [string] }>();
const isOpen = ref(!!props.open), q = ref(props.defaultQuery), at = ref(-1), press = ref(-1);
watch(() => props.open, (v) => { if (v !== undefined) isOpen.value = v; });
let dlg: HTMLDialogElement | undefined;
/** inline：直接輸出面板；否則包在 dialog 裡 */
const Wrap: FunctionalComponent<{ inline?: boolean; setEl: (el: HTMLDialogElement | undefined) => void }> = (p, { slots, attrs }) => (p.inline ? slots.default?.() : h('dialog', { ...attrs, ref: (el: unknown) => p.setEl(el as HTMLDialogElement | undefined) }, slots.default?.()));
Wrap.props = ['inline', 'setEl'];
Wrap.inheritAttrs = false;
const setDlg = (el?: HTMLDialogElement) => { dlg = el ?? undefined; };
const input = ref<HTMLInputElement>();
let back: HTMLElement | null = null;
const id = useId();
const shown = computed(() => {
  const all = props.recent?.length ? [{ label: '最近使用', items: props.recent }, ...props.groups] : props.groups;
  return props.remote ? props.groups : q.value.trim() ? filterCommands(all, q.value) : all;
});
const flat = computed(() => flatCommands(shown.value));
const act = computed(() => (at.value >= 0 && at.value < flat.value.length ? at.value : flat.value.length ? firstEnabled(flat.value) : -1));
const offset = (gi: number) => shown.value.slice(0, gi).reduce((a, g) => a + g.items.length, 0);

const setOpen = (v: boolean) => { isOpen.value = v; emit('update:open', v); };
const onHot = (e: KeyboardEvent) => { if (props.hotkey && isHotkey(e, props.hotkey)) { e.preventDefault(); setOpen(!isOpen.value); } };
onMounted(() => { if (!props.inline) window.addEventListener('keydown', onHot); });
onBeforeUnmount(() => window.removeEventListener('keydown', onHot));
watch(isOpen, async (v) => {
  const d = dlg;
  if (!d) return;
  if (v && !d.open) { back = document.activeElement as HTMLElement | null; d.showModal(); await nextTick(); input.value?.focus(); }
  if (!v && d.open) { d.close(); back?.focus?.(); }
}, { flush: 'post' });
onMounted(() => { if (isOpen.value && dlg && !dlg.open) { dlg.showModal(); input.value?.focus(); } });

const search = (v: string) => { q.value = v; at.value = -1; emit('search', v); };
const close = () => { if (!props.inline) { setOpen(false); search(''); } };
const run = (it?: CommandItem) => { if (!it || it.disabled) return; emit('select', it); close(); };
const esc = () => (q.value ? search('') : close());
const onKey = (e: KeyboardEvent) => {
  const k = e.key;
  if (k === 'ArrowDown' || k === 'ArrowUp') at.value = moveActive(flat.value, act.value, k === 'ArrowDown' ? 1 : -1);
  else if (k === 'Home' || k === 'End') at.value = k === 'Home' ? moveActive(flat.value, -1, 1) : moveActive(flat.value, 0, -1);
  else if (k === 'Enter') run(flat.value[act.value]);
  else if (k === 'Escape') esc();
  else return;
  e.preventDefault();
};
const down = (k: number, it: CommandItem, e: PointerEvent) => { e.preventDefault(); if (!it.disabled) { at.value = k; press.value = k; } };
</script>

<template>
  <Wrap :inline="inline" :set-el="setDlg" class="cmdp-dl" :aria-label="COMMAND_TEXT.dialog" @cancel.prevent="esc" @click="!inline && $event.target === dlg && close()"><div v-if="inline || isOpen" class="cmdp"><div class="cmdp-q"><Icon name="search" /><input ref="input" role="combobox" aria-expanded="true" :aria-controls="id + '-l'" aria-autocomplete="list" :aria-activedescendant="act >= 0 ? `${id}-o${act}` : undefined" :aria-label="COMMAND_TEXT.input" :placeholder="COMMAND_TEXT.placeholder" :value="q" @input="search(($event.target as HTMLInputElement).value)" @keydown="onKey"></div><div v-if="loading" class="cmdp-s" role="status"><span class="spn sm" aria-hidden="true" />{{ COMMAND_TEXT.loading }}</div><div :id="id + '-l'" class="cmdp-l" role="listbox" :aria-label="COMMAND_TEXT.results"><div v-for="(g, gi) in shown" :key="g.label" class="cmdp-g" role="group" :aria-labelledby="`${id}-g${gi}`"><div :id="`${id}-g${gi}`" class="cmdp-h">{{ g.label }}</div><div v-for="(it, j) in g.items" :id="`${id}-o${offset(gi) + j}`" :key="it.id" :class="['cmdp-o', offset(gi) + j === act && 'hl', offset(gi) + j === act && press === offset(gi) + j && 'is-press', it.disabled && 'dis']" role="option" :aria-selected="offset(gi) + j === act" :aria-disabled="it.disabled ? 'true' : undefined" @mousemove="!it.disabled && offset(gi) + j !== act && (at = offset(gi) + j)" @pointerdown="down(offset(gi) + j, it, $event)" @pointerup="press = -1" @pointerleave="press = -1" @click="run(it)"><Icon v-if="it.icon" :name="it.icon" /><span class="cmdp-t"><template v-for="(p, pi) in highlightParts(it.label, q.trim())" :key="pi"><mark v-if="p.match" :class="markClass()">{{ p.text }}</mark><template v-else>{{ p.text }}</template></template></span><span v-if="it.description" class="cmdp-d">{{ it.description }}</span><Kbd v-if="it.shortcut" :keys="it.shortcut" :mac="mac" /></div></div></div><div v-if="!loading && q.trim() && !flat.length" class="cmdp-e" role="status"><b>{{ commandEmpty(q.trim()) }}</b>{{ emptyText }}</div><div v-if="footer" class="cmdp-f" aria-hidden="true"><span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd>移動</span><span><kbd class="kbd">↵</kbd>開啟</span><span><kbd class="kbd">Esc</kbd>關閉</span></div></div></Wrap>
</template>
