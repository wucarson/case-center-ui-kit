<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { countdownClass, countdownISO, countdownParts, remainingSeconds, type CountdownVariant } from '@wucarson/amoebic-core/countdown';
import Odometer from './Odometer.vue';

/** 倒數：每秒更新，數字用跳動數字滾過去。規則在 core/countdown.ts。 */
const props = withDefaults(defineProps<{
  /** 目標時間 */
  to?: string | number | Date;
  /** 直接給剩餘秒數（不會自己倒數；展示、測試用） */
  remaining?: number;
  /** 顯示哪些單位：d h m s */
  units?: string;
  variant?: CountdownVariant;
  /** 剩下幾秒內變琥珀色 */
  warnWithin?: number;
}>(), { units: 'dhms', variant: 'default' });
const emit = defineEmits<{ end: [] }>();
const now = ref(Date.now());
const timer = setInterval(() => { if (props.remaining == null && props.to != null) now.value = Date.now(); }, 1000);
onBeforeUnmount(() => clearInterval(timer));
const sec = computed(() => props.remaining ?? (props.to != null ? remainingSeconds(props.to, now.value) : 0));
watch(sec, (s, old) => { if (s <= 0 && (old ?? 1) > 0) emit('end'); });
</script>

<template>
  <time :class="countdownClass(variant, warnWithin != null && sec <= warnWithin, sec <= 0)" :datetime="countdownISO(sec)"><span v-for="p in countdownParts(sec, units, variant === 'inline')" :key="p.key" class="cd-u"><b class="cd-v"><Odometer :value="p.value" /></b><small class="cd-l">{{ p.label }}</small></span></time>
</template>
