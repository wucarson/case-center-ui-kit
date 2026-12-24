<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { atMax, atMin, formatNum, holdRepeat, numButtonClass, numClass, numKey, numStyle, numValueText, parseNum, snapNum, type NumSize } from '@wucarson/amoebic-core/number';
import Icon from './Icon.vue';

/** 數字輸入（v-model）：減、加按鈕夾著數字；長按連續加減，到上下限按鈕停用；上下鍵、PageUp／Down、Home／End。規則在 core/number.ts。 */
const props = withDefaults(defineProps<{
  modelValue?: number;
  min?: number;
  max?: number;
  /** 間距（也決定小數位數，例：0.5） */
  step?: number;
  /** 單位，放數字右邊，例：秒、%、kW */
  unit?: string;
  /** 欄位名稱（讀屏）；放在 FormField 裡也要給 */
  label: string;
  size?: NumSize;
  /** 欄位寬度（字元數），預設 4 */
  width?: number;
  invalid?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  id?: string;
  name?: string;
}>(), { modelValue: undefined, min: undefined, max: undefined, step: 1, unit: undefined, size: 'md', width: undefined, id: undefined, name: undefined });
const emit = defineEmits<{
  'update:modelValue': [number];
  blur: [];
  /** 輸入的數字超出範圍或沒對齊間距、被自動調整（raw＝輸入的，value＝調整後的） */
  adjust: [raw: number, value: number];
}>();
const r = computed(() => ({ min: props.min, max: props.max, step: props.step }));
const v = ref(props.modelValue ?? props.min ?? 0), draft = ref<string | null>(null), press = ref<'dec' | 'inc' | null>(null), inp = ref<HTMLInputElement>();
watch(() => props.modelValue, (n) => { if (n !== undefined) v.value = n; });
let stop: (() => void) | null = null;
onBeforeUnmount(() => stop?.());
const set = (n: number) => { if (n !== v.value) { v.value = n; emit('update:modelValue', n); } };
const commit = () => { if (draft.value === null) return; const x = parseNum(draft.value); draft.value = null; const n = snapNum(x ?? v.value, r.value); set(n); if (x !== null && x !== n) emit('adjust', x, n); };
const off = computed(() => props.disabled || props.readonly);
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Enter') { commit(); return; }
  if (props.readonly) return;
  const n = numKey(e.key, draft.value !== null ? parseNum(draft.value) ?? v.value : v.value, r.value);
  if (n == null) return;
  e.preventDefault();
  draft.value = null;
  set(n);
};
const down = (d: -1 | 1, e: PointerEvent) => {
  if (off.value || e.button !== 0 || (e.currentTarget as HTMLButtonElement).disabled) return;
  e.preventDefault();
  inp.value?.focus({ preventScroll: true });
  commit();
  stop?.();
  press.value = d < 0 ? 'dec' : 'inc';
  stop = holdRepeat(() => { const n = snapNum(v.value + d * props.step, r.value); if (n === v.value) return false; set(n); return true; }, () => (press.value = null));
};
const up = () => { stop?.(); stop = null; };
</script>

<template>
  <div :class="numClass({ size, invalid, disabled, readOnly: readonly })" :style="numStyle(width)"><button type="button" :class="numButtonClass('dec', press === 'dec')" tabindex="-1" aria-label="減少" :disabled="off || atMin(v, r)" @pointerdown="down(-1, $event)" @pointerup="up" @pointerleave="up" @pointercancel="up"><Icon name="dash" /></button><label class="num-f"><input :id="id" ref="inp" type="text" inputmode="decimal" role="spinbutton" autocomplete="off" :name="name" :value="draft ?? formatNum(v, step)" :aria-label="label" :aria-valuemin="min" :aria-valuemax="max" :aria-valuenow="v" :aria-valuetext="numValueText(v, step, unit)" :aria-invalid="invalid ? 'true' : undefined" :disabled="disabled" :readonly="readonly" :data-step="step" @input="draft = ($event.target as HTMLInputElement).value" @keydown="onKey" @blur="commit(); emit('blur')"><span v-if="unit" class="num-u">{{ unit }}</span></label><button type="button" :class="numButtonClass('inc', press === 'inc')" tabindex="-1" aria-label="增加" :disabled="off || atMax(v, r)" @pointerdown="down(1, $event)" @pointerup="up" @pointerleave="up" @pointercancel="up"><Icon name="plus" /></button></div>
</template>
