<script setup lang="ts">
import { useFormBlur, useFormValue } from './form';
import { computed, useAttrs, useId } from 'vue';
import { fieldCount } from '@wucarson/amoebic-core/field';
import type { IconName } from '@wucarson/amoebic-core/icons';
import FormField from './FormField.vue';
import Icon from './Icon.vue';
import type { StyleProp } from './util';

/**
 * 文字欄位＝FormField＋輸入框。v-model:value
 *   <TextField label="工單名稱" required :maxLength="50" showCount v-model:value="name" />
 * 其他屬性（name、type、autocomplete、inputmode…）放到輸入框上；class 留在外框（同 React）
 */
defineOptions({ inheritAttrs: false });
const props = defineProps<{
  label: string;
  value?: string;
  /** 標準 v-model */
  modelValue?: string;
  placeholder?: string;
  required?: boolean;
  optional?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  empty?: boolean;
  emptyLabel?: string;
  help?: string;
  counter?: string;
  error?: string;
  multiline?: boolean;
  maxLength?: number;
  /** 有 maxLength 時自動顯示字數 */
  showCount?: boolean;
  /** 前面的圖示（只給有固定意義的，例如搜尋） */
  prefix?: IconName;
  /** 單位，放框內右側 */
  suffix?: string;
  id?: string;
  style?: StyleProp;
}>();
const emit = defineEmits<{ 'update:value': [string]; 'update:modelValue': [string]; blur: [] }>();
const { val, set } = useFormValue(props, 'value', emit, '');
const onOut = useFormBlur(emit);
const auto = useId();
const fid = computed(() => props.id ?? auto);
const count = computed(() => fieldCount(val.value, props.maxLength, props.showCount, props.counter));
const attrs = useAttrs();
const inputAttrs = computed(() => { const { class: _cls, ...rest } = attrs; return rest; });
const onInput = (e: Event) => set((e.target as HTMLInputElement).value);
</script>

<template>
  <FormField v-bind="{ label, required, optional, readOnly, disabled, empty, emptyLabel, help, error, multiline, style }" :class="attrs.class" :counter="count" :html-for="fid"><Icon v-if="prefix" :name="prefix" /><textarea v-if="multiline" v-bind="inputAttrs" :id="fid" :value="val" :placeholder="placeholder" :readonly="readOnly" :disabled="disabled" :maxlength="maxLength" :aria-invalid="error ? true : undefined" :aria-required="required || undefined" @input="onInput" @focusout="onOut" /><input v-else v-bind="inputAttrs" :id="fid" :value="val" :placeholder="placeholder" :readonly="readOnly" :disabled="disabled" :maxlength="maxLength" :aria-invalid="error ? true : undefined" :aria-required="required || undefined" @input="onInput" @focusout="onOut" /><span v-if="suffix" class="unit">{{ suffix }}</span><Icon v-if="readOnly" name="lock" /></FormField>
</template>
