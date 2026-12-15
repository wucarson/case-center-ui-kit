<script setup lang="ts">
import { accordionBlock, accordionItemClass, accordionName, type AccordionItem } from '@wucarson/amoebic-core/accordion';
import Icon from './Icon.vue';

/** 摺疊面板：原生 details／summary（Enter、Space 開合，頁內搜尋自動展開）。規則在 core/accordion.ts。 */
defineProps<{
  items: AccordionItem[];
  /** 一次只開一列 */
  single?: boolean;
  /** 標題包成 h2～h4（頁面大綱需要時） */
  level?: 2 | 3 | 4;
}>();
const name = accordionName();
</script>

<template>
  <div class="acc"><details v-for="(it, i) in items" :key="i" :class="accordionItemClass(it.disabled)" :name="single ? name : undefined" :open="(!!it.open && !it.disabled) || undefined"><summary class="acc-h" :aria-disabled="it.disabled || undefined" :tabindex="it.disabled ? -1 : undefined" @click="accordionBlock($event, it.disabled)"><component :is="'h' + level" v-if="level">{{ it.title }}</component><template v-else>{{ it.title }}</template><Icon name="chevronDown" /></summary><div class="acc-c">{{ it.content }}</div></details></div>
</template>
