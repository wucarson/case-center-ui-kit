<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { fracVar, rangeClamp, sliderFrac, sliderText } from '@wucarson/amoebic-core/slider';

/** 區間滑桿：兩個圓點選一段範圍（例：價格）；兩點至少差 gap（預設一個 step）。 */
const props = withDefaults(defineProps<{
  label: string;
  value?: [number, number];
  modelValue?: [number, number];
  min?: number;
  max?: number;
  step?: number;
  gap?: number;
  /** 兩點的報讀名稱（預設「最低○○」「最高○○」） */
  names?: [string, string];
  format?: (v: number) => string;
  showValue?: boolean;
  disabled?: boolean;
}>(), { modelValue: undefined, value: undefined, min: 0, max: 100, step: 1, showValue: true });
const emit = defineEmits<{ 'update:value': [[number, number]]; 'update:modelValue': [[number, number]] }>();
const v = ref<[number, number]>([...(props.modelValue ?? props.value ?? [props.min, props.max])] as [number, number]);
watch(() => props.modelValue ?? props.value, (n) => { if (n) v.value = [n[0], n[1]]; });
const nm = computed(() => props.names ?? [`最低${props.label}`, `最高${props.label}`]);
const vars = computed(() => ({ '--a': fracVar(sliderFrac(v.value[0], props.min, props.max)), '--b': fracVar(sliderFrac(v.value[1], props.min, props.max)) }));
const onInput = (e: Event, which: 0 | 1) => {
  const el = e.target as HTMLInputElement;
  v.value = rangeClamp(+el.value, which, v.value, props.gap ?? props.step);
  el.value = String(v.value[which]);
  emit('update:value', v.value); emit('update:modelValue', v.value);
};
</script>

<template>
  <div class="sld-w" role="group" :aria-label="label + '區間'"><span>{{ label }}</span><b v-if="showValue">{{ sliderText(v[0], format) }} – {{ sliderText(v[1], format) }}</b><div :class="['rng', disabled && 'dis']" :style="vars"><input v-for="i in ([0, 1] as const)" :key="i" class="sld" type="range" :min="min" :max="max" :step="step" :value="v[i]" :disabled="disabled" :aria-label="nm[i]" :aria-valuetext="sliderText(v[i], format)" @input="onInput($event, i)"></div></div>
</template>
