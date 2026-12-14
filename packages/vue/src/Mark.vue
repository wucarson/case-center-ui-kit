<script setup lang="ts">
import { markClass, type MarkTone } from '@wucarson/amoebic-core/mark';

/** 標記：原生 mark；current＝多筆中目前這筆（實色）。規則在 core/mark.ts。 */
defineProps<{ tone?: MarkTone; current?: boolean }>();
</script>

<template>
  <mark :class="markClass(tone)" :aria-current="current ? 'true' : undefined"><slot /></mark>
</template>
