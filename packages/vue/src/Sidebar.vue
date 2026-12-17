<script setup lang="ts">
import { computed, nextTick, ref, watch, type Component } from 'vue';
import { cx, isActivateKey } from '@wucarson/amoebic-core/dom';
import {
  SIDEBAR_CHEVRON, placeSidebarIndicator, sidebarBrandLabel, sidebarClass, sidebarGroupToggleClass, sidebarHasActive, sidebarInitialOpen,
  sidebarItemClass, sidebarPicks, sidebarSubClass, sidebarTipTop, toggleAt, type SidebarGroup, type SidebarItem,
} from '@wucarson/amoebic-core/sidebar';
import Icon from './Icon.vue';
import type { StyleProp } from './util';

export type { SidebarGroup, SidebarItem } from '@wucarson/amoebic-core/sidebar';

/**
 * 側邊選單：選中＝淡主色底＋填滿圖示，選中片彈性滑動；群組可收合；可收合成圖示列（滑過顯示名稱）。v-model:value、v-model:collapsed。規則在 core/sidebar.ts。
 * 項目給 href 時是真正的連結；update:value 第二個參數是點擊事件，單頁應用可 preventDefault() 後自己換頁。
 * 或給 link-as（例：RouterLink、NuxtLink）讓框架換頁、預先載入：網址改用 to 傳入，這時不要 preventDefault()。
 * 自訂圖示：<template #icon="{ item, selected }">…</template>（selected＝選中時的版本，例：填滿版）
 */
const props = defineProps<{
  groups: SidebarGroup[];
  /** 目前頁的 key */
  value?: string;
  /** 有網址的項目改用框架的連結元件（例：RouterLink、NuxtLink）；網址改用 to 傳入 */
  linkAs?: Component | string;
  /** 收合成圖示列 */
  collapsed?: boolean;
  /** 點品牌列切換收合（要搭配 v-model:collapsed） */
  collapsible?: boolean;
  brand?: { logo: string; name: string };
  user?: { name: string; initial: string };
  style?: StyleProp;
}>();
const emit = defineEmits<{ 'update:value': [string, MouseEvent?]; 'update:collapsed': [boolean] }>();
defineSlots<{ icon?(p: { item: SidebarItem; selected: boolean }): unknown }>();
const pick = (e: MouseEvent, it: SidebarItem) => { if (sidebarPicks(e, it.href)) emit('update:value', it.key, e); };
const open = ref(sidebarInitialOpen(props.groups));
const tip = ref<{ text: string; top: number } | null>(null);
const list = ref<HTMLElement>();
const ind = ref<HTMLElement>();
const has = computed(() => sidebarHasActive(props.groups, props.value));
watch([() => props.value, () => props.collapsed, open], async () => { await nextTick(); placeSidebarIndicator(list.value, ind.value); }, { immediate: true, deep: true });
const showTip = (e: MouseEvent, text: string) => { if (props.collapsed && list.value) tip.value = { text, top: sidebarTipTop(list.value, e.currentTarget as HTMLElement) }; };
const toggle = (k: number) => { open.value = toggleAt(open.value, k); };
const fold = () => { if (props.collapsible) emit('update:collapsed', !props.collapsed); };
const onKey = (e: KeyboardEvent, fn: () => void) => { if (isActivateKey(e.key)) { e.preventDefault(); fn(); } };
</script>

<template>
  <div :class="sidebarClass(collapsed)" :style="style"><nav class="sd"><div v-if="brand" class="sd-brand" :role="collapsible ? 'button' : undefined" :tabindex="collapsible ? 0 : undefined" :aria-label="collapsible ? sidebarBrandLabel(collapsed) : undefined" :aria-expanded="collapsible ? !collapsed : undefined" @click="fold" @keydown="onKey($event, fold)"><i class="sd-logo">{{ brand.logo }}</i><b>{{ brand.name }}</b></div><div ref="list" class="sd-list"><i v-if="has" ref="ind" class="sd-ind" aria-hidden="true" /><template v-for="(g, k) in groups" :key="k"><template v-if="g.collapsible"><span :class="sidebarGroupToggleClass(open[k])" role="button" tabindex="0" :aria-expanded="open[k]" @click="toggle(k)" @keydown="onKey($event, () => toggle(k))">{{ g.label }}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="SIDEBAR_CHEVRON" /></span><div :class="sidebarSubClass(open[k])"><div><component :is="it.href ? (linkAs ?? 'a') : 'span'" v-for="it in g.items" :key="it.key" :class="sidebarItemClass(it.key === value)" v-bind="linkAs ? { to: it.href } : { href: it.href }" :role="it.href ? undefined : 'link'" :tabindex="it.href ? undefined : 0" :aria-current="it.key === value ? 'page' : undefined" @click="pick($event, it)" @keydown="it.href || onKey($event, () => emit('update:value', it.key))" @mouseenter="showTip($event, it.label)" @mouseleave="tip = null"><template v-if="$slots.icon"><i class="ic ln sd-ic"><slot name="icon" :item="it" :selected="false" /></i><i class="ic fl sd-ic"><slot name="icon" :item="it" :selected="true" /></i></template><template v-else-if="it.icon"><Icon :name="it.icon" class="ln" /><Icon :name="it.icon" fill /></template><span>{{ it.label }}</span><b v-if="it.count != null">{{ it.count }}</b></component></div></div></template><template v-else><span class="sd-g">{{ g.label }}</span><component :is="it.href ? (linkAs ?? 'a') : 'span'" v-for="it in g.items" :key="it.key" :class="sidebarItemClass(it.key === value)" v-bind="linkAs ? { to: it.href } : { href: it.href }" :role="it.href ? undefined : 'link'" :tabindex="it.href ? undefined : 0" :aria-current="it.key === value ? 'page' : undefined" @click="pick($event, it)" @keydown="it.href || onKey($event, () => emit('update:value', it.key))" @mouseenter="showTip($event, it.label)" @mouseleave="tip = null"><template v-if="$slots.icon"><i class="ic ln sd-ic"><slot name="icon" :item="it" :selected="false" /></i><i class="ic fl sd-ic"><slot name="icon" :item="it" :selected="true" /></i></template><template v-else-if="it.icon"><Icon :name="it.icon" class="ln" /><Icon :name="it.icon" fill /></template><span>{{ it.label }}</span><b v-if="it.count != null">{{ it.count }}</b></component></template></template></div><div v-if="user" class="sd-me"><i class="av">{{ user.initial }}</i><span>{{ user.name }}</span></div></nav><span v-if="collapsed" :class="cx('sd-tip', tip && 'show')" :style="tip ? { top: tip.top + 'px' } : undefined" aria-hidden="true">{{ tip?.text }}</span></div>
</template>
