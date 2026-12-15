<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import { clampSplit, dragSplit, handleClass, handleOrientation, loadSplit, saveSplit, splitClass, splitKey, splitStyle, type SplitDirection } from '@wucarson/amoebic-core/splitter';

/** 分隔欄：拖曳中間的把手調整兩欄比例（v-model＝第一欄 %）；方向鍵每次 10%。兩欄放在 #first、#second。規則在 core/splitter.ts。 */
const props = withDefaults(defineProps<{
  modelValue?: number;
  /** 預設比例（也是雙擊、Enter 回到的值） */
  default?: number;
  min?: number;
  max?: number;
  /** 把手的名稱（讀屏），例：調整案件清單寬度 */
  label?: string;
  direction?: SplitDirection;
  disabled?: boolean;
  /** 記住比例：存在 localStorage 的名稱 */
  persist?: string;
}>(), { modelValue: undefined, default: 50, min: 20, max: 80, label: '調整寬度', direction: 'horizontal' });
const emit = defineEmits<{ 'update:modelValue': [number] }>();
const v = ref(props.modelValue ?? loadSplit(props.persist, props.default)), drag = ref(false), box = ref<HTMLElement>(), id = useId();
watch(() => props.modelValue, (n) => { if (n !== undefined) v.value = n; });
const set = (n: number) => { v.value = clampSplit(n, props.min, props.max); saveSplit(props.persist, v.value); emit('update:modelValue', v.value); };
const onKey = (e: KeyboardEvent) => {
  if (props.disabled) return;
  const n = splitKey(e.key, v.value, { min: props.min, max: props.max, def: props.default, dir: props.direction });
  if (n == null) return;
  e.preventDefault();
  set(n);
};
const onDown = (e: PointerEvent) => {
  if (props.disabled || e.button !== 0) return;
  drag.value = true;
  dragSplit(e.currentTarget as HTMLElement, box.value!, e, { min: props.min, max: props.max, dir: props.direction }, set, () => (drag.value = false));
};
</script>

<template>
  <div ref="box" :class="splitClass(direction, disabled)" :style="splitStyle(v)"><div :id="id" class="split-p"><slot name="first" /></div><div :class="handleClass(drag)" role="separator" :tabindex="disabled ? -1 : 0" :aria-orientation="handleOrientation(direction)" :aria-valuenow="Math.round(v)" :aria-valuemin="min" :aria-valuemax="max" :aria-label="label" :aria-controls="id" :aria-disabled="disabled ? 'true' : undefined" @keydown="onKey" @pointerdown="onDown" @dblclick="!disabled && set(props.default)"><i /></div><div class="split-p"><slot name="second" /></div></div>
</template>
