<script setup lang="ts">
import { computed } from 'vue';
import { ODO_DIGITS, odometerParts, odometerShape } from '@wucarson/amoebic-core/odometer';

/** 跳動數字：數字更新時每位數滾到新值（個位先動）；位數結構改變時直接換。規則在 core/odometer.ts。 */
const props = defineProps<{
  value: number | string;
  /** 數字轉文字（預設千分位） */
  format?: (v: number) => string;
}>();
const text = computed(() => (typeof props.value === 'number' ? (props.format ?? ((v: number) => v.toLocaleString('en-US')))(props.value) : props.value));
</script>

<template>
  <span class="odo"><span class="odo-v sr-t">{{ text }}</span><span :key="odometerShape(text)" class="odo-f" aria-hidden="true"><template v-for="(p, i) in odometerParts(text)" :key="i"><span v-if="p.digit" class="odo-d" :style="{ '--d': p.d, '--i': p.i }"><span><i v-for="k in ODO_DIGITS" :key="k">{{ k }}</i></span></span><span v-else class="odo-s">{{ p.ch }}</span></template></span></span>
</template>
