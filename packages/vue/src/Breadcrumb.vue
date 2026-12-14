<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { CRUMB_NAV_LABEL, crumbEntries, crumbMoreLabel, type Crumb } from '@wucarson/amoebic-core/breadcrumb';
import Icon from './Icon.vue';

/** 麵包屑：目前頁面在第幾層；最後一項是目前頁面（不用給 href）。規則在 core/breadcrumb.ts。 */
const props = withDefaults(defineProps<{
  items: Crumb[];
  /** 超過幾層時把中間收成「…」選單（預設 4，最少 3） */
  max?: number;
  /** nav 的名稱（預設「位置」） */
  label?: string;
  /** 一開始打開「…」選單（展示、截圖用） */
  defaultOpen?: boolean;
}>(), { label: CRUMB_NAV_LABEL });
/** 點連結時（單頁應用自己換頁：呼叫 e.preventDefault()） */
const emit = defineEmits<{ navigate: [item: Crumb, e: MouseEvent] }>();
const open = ref(!!props.defaultOpen);
const ol = ref<HTMLOListElement>();
const more: { el: HTMLButtonElement | null } = { el: null };   // 在 v-for 裡：用函式 ref 拿單一元素
const setMore = (el: unknown) => { more.el = el as HTMLButtonElement | null; };
const entries = computed(() => crumbEntries(props.items, props.max));
const down = (e: PointerEvent) => { if (!ol.value?.contains(e.target as Node)) open.value = false; };
watch(open, (o) => (o ? document.addEventListener('pointerdown', down) : document.removeEventListener('pointerdown', down)), { immediate: true });
onBeforeUnmount(() => document.removeEventListener('pointerdown', down));
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open.value) { e.stopPropagation(); open.value = false; more.el?.focus(); } };
</script>

<template>
  <nav :aria-label="label"><ol ref="ol" :class="['bc', open && 'open']" @keydown="onKey"><template v-for="(e, i) in entries" :key="i"><li v-if="e.kind === 'more'"><button :ref="setMore" class="bc-more" type="button" :aria-label="crumbMoreLabel(e.items.length)" :aria-expanded="open" aria-haspopup="true" @click="open = !open"><Icon name="dots" /></button><ul class="bc-m"><li v-for="(c, j) in e.items" :key="j"><a :href="c.href" @click="emit('navigate', c, $event)">{{ c.label }}</a></li></ul></li><li v-else-if="e.kind === 'current'"><span aria-current="page">{{ e.item.label }}</span></li><li v-else :class="e.up ? 'up' : undefined"><a :href="e.item.href" @click="emit('navigate', e.item, $event)">{{ e.item.label }}</a></li></template></ol></nav>
</template>
