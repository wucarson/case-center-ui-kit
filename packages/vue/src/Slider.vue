<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { fracVar, sliderFrac, sliderText } from '@wucarson/amoebic-core/slider';

/** 滑桿：拖曳調整數值；位置比精確數字重要時用。原生 range（方向鍵、Home／End 內建）。規則在 core/slider.ts。 */
const props = withDefaults(defineProps<{
  label: string;
  value?: number;
  modelValue?: number;
  min?: number;
  max?: number;
  step?: number;
  /** 數值顯示格式，例：(v) => v + '%'；也用在報讀 */
  format?: (v: number) => string;
  /** 標籤右邊顯示數值（預設 true） */
  showValue?: boolean;
  disabled?: boolean;
}>(), { modelValue: undefined, value: undefined, min: 0, max: 100, step: 1, showValue: true });
const emit = defineEmits<{ 'update:value': [number]; 'update:modelValue': [number] }>();
const v = ref(props.modelValue ?? props.value ?? props.min);
watch(() => props.modelValue ?? props.value, (n) => { if (n !== undefined) v.value = n; });
const fill = computed(() => fracVar(sliderFrac(v.value, props.min, props.max)));
const onInput = (e: Event) => { v.value = +(e.target as HTMLInputElement).value; emit('update:value', v.value); emit('update:modelValue', v.value); };
</script>

<template>
  <label class="sld-w"><span>{{ label }}</span><b v-if="showValue">{{ sliderText(v, format) }}</b><input class="sld" type="range" :min="min" :max="max" :step="step" :value="v" :disabled="disabled" :aria-valuetext="format ? format(v) : undefined" :style="{ '--v': fill }" @input="onInput"></label>
</template>
