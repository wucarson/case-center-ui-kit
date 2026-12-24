<script setup lang="ts">
import { useFormBlur, useFormValue } from './form';
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { onOutsidePointer } from '@wucarson/amoebic-core/dom';
import { COMBO_EMPTY, comboClass, comboIcon, comboKey, comboListId, comboOptionClass, comboOptionId, filterItems, labelOf, optionLabel, optionValue, type Option } from '@wucarson/amoebic-core/listbox';
import Icon from './Icon.vue';
import type { StyleProp } from './util';

/** 下拉選單：從固定清單選一個值；打字可篩選。↑↓ 移動、Enter 選取、Esc 關閉。v-model:value。規則在 core/listbox.ts。 */
const props = withDefaults(defineProps<{
  /** 文字，或 { value, label }：顯示名稱、回傳編號 */
  items: Option[];
  value?: string;
  /** 標準 v-model */
  modelValue?: string;
  /** 停用：輸入框停用（放在 FormField 裡由欄位畫停用樣式） */
  disabled?: boolean;
  placeholder?: string;
  /** 欄位名稱：給清單與展開鈕念 */
  label: string;
  /** 沒有外部 <label> 時打開，用 label 命名輸入框 */
  selfLabelled?: boolean;
  invalid?: boolean;
  /** 放在 FormField 裡：只輸出輸入框與箭頭，外框由 FormField 畫 */
  inField?: boolean;
  /** 清單跟在欄位下方、不浮起（放在對話框、面板裡） */
  inlineMenu?: boolean;
  defaultOpen?: boolean;
  defaultQuery?: string;
  id?: string;
  style?: StyleProp;
}>(), { value: '' });
const emit = defineEmits<{ 'update:value': [string]; 'update:modelValue': [string]; blur: [] }>();
const { val, set } = useFormValue(props, 'value', emit, '');
const onOut = useFormBlur(emit);
const auto = useId();
const inputId = computed(() => props.id ?? auto);
const listId = computed(() => comboListId(inputId.value));
const root = ref<HTMLElement>();
const unit = ref<HTMLElement>();   // 放在欄位裡時，範圍是欄位的輸入框區
const open = ref(!!props.defaultOpen);
const query = ref<string | null>(props.defaultQuery ?? null);
const cursor = ref(props.defaultQuery ? 0 : -1);
const shown = computed(() => filterItems(props.items, query.value));
const close = () => { open.value = false; query.value = null; cursor.value = -1; };
const pick = (t: string) => { set(t); close(); };
let off: (() => void) | undefined;
const bind = (o: boolean) => { const box = root.value ?? unit.value?.parentElement; off?.(); off = o && box ? onOutsidePointer(box, close) : undefined; };
watch(open, bind, { flush: 'post' });
onMounted(() => bind(open.value));
onBeforeUnmount(() => off?.());
const onInput = (e: Event) => { query.value = (e.target as HTMLInputElement).value; open.value = true; cursor.value = 0; };
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Tab') { close(); return; }
  const r = comboKey(open.value, cursor.value, shown.value.length, e.key);
  if (!r) return;
  e.preventDefault();
  if (r.type === 'open') open.value = true;
  else if (r.type === 'move') cursor.value = r.index;
  else if (r.type === 'pick') pick(optionValue(shown.value[r.index]));
  else close();
};
const active = computed(() => (open.value && cursor.value >= 0 ? comboOptionId(inputId.value, cursor.value) : undefined));
</script>

<template>
  <template v-if="inField"><input :id="inputId" role="combobox" :aria-expanded="open" :aria-controls="listId" :aria-activedescendant="active" aria-autocomplete="list" :aria-invalid="invalid || undefined" :aria-label="selfLabelled ? label : undefined" autocomplete="off" :placeholder="placeholder" :value="query ?? labelOf(items, val)" :disabled="disabled" @input="onInput" @focus="open = true" @keydown="onKey" @focusout="onOut" /><span ref="unit" class="unit" aria-hidden="true"><Icon name="chevronDown" /></span><div v-if="open" :id="listId" class="dd-m" role="listbox" :aria-label="label"><template v-if="shown.length"><div v-for="(t, i) in shown" :id="comboOptionId(inputId, i)" :key="optionValue(t)" role="option" :aria-selected="optionValue(t) === val" :class="comboOptionClass(optionValue(t) === val, i === cursor) || undefined" @mousedown.prevent="pick(optionValue(t))" @mousemove="cursor = i">{{ optionLabel(t) }}<Icon name="check" /></div></template><div v-else class="none">{{ COMBO_EMPTY }}</div></div></template>
  <div v-else ref="root" :class="[comboClass({ open, inlineMenu, invalid }), disabled && 'dis']" :style="style" @focusout="onOut"><div class="dd-t"><input :id="inputId" role="combobox" :aria-expanded="open" :aria-controls="listId" :aria-activedescendant="active" aria-autocomplete="list" :aria-invalid="invalid || undefined" :aria-label="selfLabelled ? label : undefined" autocomplete="off" :placeholder="placeholder" :value="query ?? labelOf(items, val)" :disabled="disabled" @input="onInput" @focus="open = true" @keydown="onKey" /><Icon :name="comboIcon(open)" /></div><div v-if="open" :id="listId" class="dd-m" role="listbox" :aria-label="label"><template v-if="shown.length"><div v-for="(t, i) in shown" :id="comboOptionId(inputId, i)" :key="optionValue(t)" role="option" :aria-selected="optionValue(t) === val" :class="comboOptionClass(optionValue(t) === val, i === cursor) || undefined" @mousedown.prevent="pick(optionValue(t))" @mousemove="cursor = i">{{ optionLabel(t) }}<Icon name="check" /></div></template><div v-else class="none">{{ COMBO_EMPTY }}</div></div></div>
</template>
