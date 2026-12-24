<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { fracVar, rangeClamp, rangeNote, sliderFrac, sliderText, thumbRange } from '@wucarson/amoebic-core/slider';
import NumberInput from './NumberInput.vue';

/** 區間滑桿：兩個圓點選一段範圍（例：價格）；兩點至少差 gap（預設一個 step）。 */
const props = withDefaults(defineProps<{
  label: string;
  value?: [number, number];
  modelValue?: [number, number];
  min?: number;
  max?: number;
  step?: number;
  gap?: number;
  /** 加兩個數字輸入框：要輸入精確數字時開；Enter 或離開欄位才更新滑桿，超出範圍自動調整並說明 */
  inputs?: boolean;
  /** 單位，例：%；輸入框和數值都會顯示 */
  unit?: string;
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
const fmt = computed(() => props.format ?? (props.unit ? (n: number) => n + props.unit! : undefined));
const note = ref('');
const thumb = (i: 0 | 1) => thumbRange(i, v.value, { min: props.min, max: props.max, step: props.step, gap: props.gap ?? props.step });
const set = (n: number, which: 0 | 1) => {
  v.value = rangeClamp(n, which, v.value, props.gap ?? props.step);
  note.value = '';
  emit('update:value', v.value); emit('update:modelValue', v.value);
};
const onInput = (e: Event, which: 0 | 1) => {
  const el = e.target as HTMLInputElement;
  set(+el.value, which);
  el.value = String(v.value[which]);
};
const onAdjust = (raw: number, n: number, i: 0 | 1) => (note.value = rangeNote(raw, n, { min: props.min, max: props.max, step: props.step }, thumb(i), fmt.value));
</script>

<template>
  <div class="sld-w" role="group" :aria-label="label + '區間'"><span>{{ label }}</span><b v-if="showValue">{{ sliderText(v[0], fmt) }} – {{ sliderText(v[1], fmt) }}</b><div :class="['rng', disabled && 'dis']" :style="vars"><input v-for="i in ([0, 1] as const)" :key="i" class="sld" type="range" :min="min" :max="max" :step="step" :value="v[i]" :disabled="disabled" :aria-label="nm[i]" :aria-valuetext="sliderText(v[i], fmt)" @input="onInput($event, i)"></div><div v-if="inputs" class="rng-in"><template v-for="i in ([0, 1] as const)" :key="i"><i v-if="i === 1" aria-hidden="true" /><NumberInput size="sm" :width="5" :label="nm[i]" :model-value="v[i]" v-bind="thumb(i)" :unit="unit" :disabled="disabled" @update:model-value="set($event, i)" @adjust="(raw: number, n: number) => onAdjust(raw, n, i)" /></template></div><div v-if="inputs" class="rng-n" aria-live="polite">{{ note }}</div></div>
</template>
