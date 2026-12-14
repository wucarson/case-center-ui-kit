<script setup lang="ts">
import { highlightParts, type MarkTone } from '@wucarson/amoebic-core/mark';
import Mark from './Mark.vue';

/** 把 text 裡符合 query 的字包成 mark（不分大小寫）；current＝第幾個符合的是目前這筆。 */
defineProps<{ text: string; query?: string; tone?: MarkTone; current?: number }>();
</script>

<template>
  <span><template v-for="(p, i) in highlightParts(text, query)" :key="i"><Mark v-if="p.match" :tone="tone" :current="p.n === current">{{ p.text }}</Mark><template v-else>{{ p.text }}</template></template></span>
</template>
