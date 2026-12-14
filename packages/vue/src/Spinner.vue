<script setup lang="ts">
import { useSlots } from 'vue';
import { SPINNER_LABEL, spinnerClass, type SpinnerSize } from '@wucarson/amoebic-core/progress';

/** 載入中：不知道要多久的等待。顏色跟著文字；文字放預設插槽（有文字時轉圈不讀出、文字 role="status"）。 */
withDefaults(defineProps<{ size?: SpinnerSize; /** 沒有文字時的報讀名稱 */ label?: string }>(), { label: SPINNER_LABEL });
const slots = useSlots();
</script>

<template>
  <span v-if="slots.default" class="spn-t" role="status"><span :class="spinnerClass(size)" aria-hidden="true" /><slot /></span>
  <span v-else :class="spinnerClass(size)" role="status" :aria-label="label" />
</template>
