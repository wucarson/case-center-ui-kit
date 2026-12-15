<script setup lang="ts">
import { ref } from 'vue';
import { numText } from '@wucarson/amoebic-core/metrics';
import { useCount } from './motion';

/** 數字（.num）：animate 時第一次顯示從 from（預設 0）滾上來，換值從舊值滾到新值（統計卡、分段統計條共用） */
const props = defineProps<{ value: number | string; animate?: boolean; from?: number }>();
const el = ref<HTMLElement>();
useCount(el, () => props.value, () => props.animate, () => props.from ?? 0);
</script>

<template>
  <b ref="el" class="num">{{ numText(value) }}</b>
</template>
