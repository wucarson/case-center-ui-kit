<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { editableClass, editableName, editError, editKey } from '@wucarson/amoebic-core/editable';
import Icon from './Icon.vue';

/** 行內編輯（v-model）：平常是文字，點一下就地變成欄位；一次改一個值。規則在 core/editable.ts。 */
const props = withDefaults(defineProps<{
  /** 欄位名稱（讀屏），例：案場名稱 */
  label: string;
  modelValue?: string;
  /** 空白時的提示字，例：加上備註 */
  placeholder?: string;
  /** 多行：Enter 換行，Ctrl／⌘＋Enter 存 */
  multiline?: boolean;
  required?: boolean;
  maxlength?: number;
  /** 檢查內容；回傳錯誤說明，沒問題回傳空值 */
  validate?: (v: string) => string | null | undefined;
  /** 離開欄位時：save 存（預設）、cancel 還原 */
  blur?: 'save' | 'cancel';
  /** 儲存中：淡化、不能再點 */
  saving?: boolean;
  /** 外部錯誤（例：伺服器拒絕），顯示在下方 */
  error?: string;
  disabled?: boolean;
  /** 一開始就在編輯中，與草稿內容（展示、截圖用） */
  defaultEditing?: boolean;
  defaultDraft?: string;
}>(), { modelValue: undefined, placeholder: undefined, maxlength: undefined, validate: undefined, blur: 'save', error: undefined, defaultDraft: undefined });
const emit = defineEmits<{ 'update:modelValue': [string] }>();
const v = ref(props.modelValue ?? ''), on = ref(!!props.defaultEditing), draft = ref(props.defaultDraft ?? v.value), err = ref('');
const btn = ref<HTMLButtonElement>(), field = ref<HTMLInputElement | HTMLTextAreaElement>();
watch(() => props.modelValue, (n) => { if (n !== undefined) v.value = n; });
const msg = computed(() => (on.value && err.value) || props.error || '');
const f = computed(() => ({ class: 'edt-f', value: draft.value, 'aria-label': props.label, required: props.required, maxlength: props.maxlength, tabindex: on.value ? 0 : -1, 'aria-invalid': msg.value ? ('true' as const) : undefined }));
const open = async () => {
  if (props.disabled || props.saving) return;
  draft.value = v.value; err.value = ''; on.value = true;
  await nextTick();
  field.value?.focus(); field.value?.select();
};
const close = async (save: boolean, back: boolean) => {
  if (!on.value) return;
  if (save) {
    const m = editError(draft.value, { required: props.required, validate: props.validate });
    if (m && back) { err.value = m; return; }
    if (!m && draft.value !== v.value) { v.value = draft.value; emit('update:modelValue', v.value); }
  }
  err.value = ''; on.value = false;
  if (back) { await nextTick(); btn.value?.focus({ preventScroll: true }); }
};
const onInput = (e: Event) => { draft.value = (e.target as HTMLInputElement).value; err.value = ''; };
const onKey = (e: KeyboardEvent) => { const k = editKey(e, props.multiline); if (!k) return; e.preventDefault(); e.stopPropagation(); close(k === 'save', true); };
</script>

<template>
  <span :class="editableClass({ editing: on, error: msg })" :aria-busy="saving || undefined"><button ref="btn" type="button" class="edt-p" :aria-label="editableName(label, v, placeholder)" :disabled="disabled" @click="open"><span :class="v ? undefined : 'edt-ph'">{{ v || placeholder }}</span><Icon v-if="!disabled" name="edit" /></button><textarea v-if="multiline" ref="field" rows="2" v-bind="f" @input="onInput" @keydown="onKey" @blur="close(blur === 'save', false)" /><input v-else ref="field" type="text" v-bind="f" @input="onInput" @keydown="onKey" @blur="close(blur === 'save', false)"><span v-if="msg" class="edt-x" role="alert">{{ msg }}</span></span>
</template>
