<script setup lang="ts">
import { computed } from 'vue';
import { progressAria, ringClass, ringP, ringText, type ProgressTone } from '@wucarson/amoebic-core/progress';

/** 圓環進度：空間小、放在卡片角落時用；中間寫百分比或 detail。 */
const props = withDefaults(defineProps<{
  /** 報讀用名稱（預設「進度」） */
  label?: string;
  value?: number;
  max?: number;
  indeterminate?: boolean;
  detail?: string;
  valueText?: string;
  size?: 'md' | 'lg';
  tone?: ProgressTone;
}>(), { label: '進度' });
const aria = computed(() => progressAria(props.label, props));
const p = computed(() => ringP(props));
</script>

<template>
  <span :class="ringClass(size, tone, indeterminate)" v-bind="aria" :style="p === undefined ? undefined : { '--p': p }">{{ ringText(props) }}</span>
</template>
