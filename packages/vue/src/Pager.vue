<script setup lang="ts">
import { PAGER_ICON, PAGER_LABEL, pagerName, pagerText, type PagerDirection, type PagerLink } from '@wucarson/amoebic-core/pager';

/** 上一頁／下一頁：有順序的頁面。規則在 core/pager.ts。 */
withDefaults(defineProps<{
  /** 沒有上一頁就不給 */
  prev?: PagerLink | null;
  next?: PagerLink | null;
  /** nav 的名稱 */
  label?: string;
}>(), { label: PAGER_LABEL });
/** 點連結時（單頁應用自己換頁：呼叫 e.preventDefault()） */
const emit = defineEmits<{ navigate: [direction: PagerDirection, e: MouseEvent] }>();
</script>

<template>
  <nav class="pgr" :aria-label="label"><div class="pgr-l"><a v-if="prev" class="pgr-a" rel="prev" :href="prev.href" :aria-label="pagerName('prev', prev)" @click="emit('navigate', 'prev', $event)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="PAGER_ICON.prev"></svg><b>{{ pagerText('prev', prev) }}</b></a><a v-if="next" class="pgr-a next" rel="next" :href="next.href" :aria-label="pagerName('next', next)" @click="emit('navigate', 'next', $event)"><b>{{ pagerText('next', next) }}</b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="PAGER_ICON.next"></svg></a></div></nav>
</template>
