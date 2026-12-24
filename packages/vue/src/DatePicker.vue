<script setup lang="ts">
import { useFormBlur, useFormValue } from './form';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { MONTH_NEXT, MONTH_PREV, canPickDay, canShift, clampDay, dateFieldLabel, dateGridKey, dayClass, isDateOpenKey, monthTitle, placeDaySel, presetClass, shiftView, viewOf, type MonthView } from '@wucarson/amoebic-core/date';
import { cx, onOutsidePointer } from '@wucarson/amoebic-core/dom';
import { PRESETS, WEEK, fmtDay, fromISO, monthCells, todayISO } from '@wucarson/amoebic-core/dates';
import Icon from './Icon.vue';
import type { StyleProp } from './util';

/** 日期選擇：左側快捷（今天、明天、一週後、月底）、右側月曆；選了就生效。方向鍵移動、Enter 選取、Esc 關閉。v-model:value。規則在 core/date.ts。 */
const props = defineProps<{
  /** 'YYYY-MM-DD'；空字串＝未選 */
  value?: string;
  /** 標準 v-model */
  modelValue?: string;
  /** 停用：不能展開（展示牆尚無停用樣式） */
  disabled?: boolean;
  /** 讀屏名稱，例：「結束日期」 */
  label: string;
  help?: string;
  /** 最早可選（之前的日期變淡、不能選） */
  min?: string;
  /** 最晚可選（之後的日期變淡、不能選） */
  max?: string;
  /** 今天（測試、資料截止日用）；預設是系統今天 */
  today?: string;
  defaultOpen?: boolean;
  style?: StyleProp;
}>();
const emit = defineEmits<{ 'update:value': [string]; 'update:modelValue': [string]; blur: [] }>();
const { val, set } = useFormValue(props, 'value', emit, '');
const onOut = useFormBlur(emit);
const today = computed(() => props.today ?? todayISO());
const open = ref(!!props.defaultOpen);
const start = () => val.value || clampDay(today.value, props.min, props.max);
const view = ref<MonthView>(viewOf(start()));
const cursor = ref(start());
watch(val, () => { view.value = viewOf(start()); cursor.value = start(); });
const root = ref<HTMLElement>();
const grid = ref<HTMLElement>();
const sel = ref<HTMLElement>();
const cells = computed(() => monthCells(view.value[0], view.value[1]));
let off: (() => void) | undefined;
const bind = (o: boolean) => { off?.(); off = o && root.value ? onOutsidePointer(root.value, () => { open.value = false; }) : undefined; };
watch(open, bind, { flush: 'post' });
onMounted(() => bind(open.value));
onBeforeUnmount(() => off?.());
watch([open, val, view], async () => { await nextTick(); placeDaySel(grid.value, sel.value); }, { immediate: true });
const pick = (d: string) => { if (!canPickDay(d, props.min, props.max)) return; set(d); open.value = false; };
const shift = (n: number) => { if (canShift(view.value, n, props.min, props.max)) view.value = shiftView(view.value, n); };
const onGridKey = (e: KeyboardEvent) => {
  const r = dateGridKey(cursor.value, e.key, props.min, props.max);
  if (!r) return;
  e.preventDefault();
  if (r.type === 'move') { cursor.value = r.cursor; view.value = r.view; }
  else if (r.type === 'pick') pick(cursor.value);
  else open.value = false;
};
const onFieldKey = (e: KeyboardEvent) => { if (!props.disabled && isDateOpenKey(e.key)) { e.preventDefault(); open.value = true; } };
</script>

<template>
  <div ref="root" :class="cx('dp', open && 'open', disabled && 'dis')" :style="style" @focusout="onOut"><div class="dp-f" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled || undefined" :aria-label="dateFieldLabel(label, val)" aria-haspopup="dialog" :aria-expanded="open" @click="!disabled && (open = !open)" @keydown="onFieldKey"><span class="roll"><span>{{ val ? fmtDay(val) : '' }}</span></span><Icon name="calendar" /></div><div v-if="help" class="dp-h">{{ help }}</div><div v-if="open" class="dp-p" role="dialog" :aria-label="label"><div class="dp-pre"><span v-for="p in PRESETS(today)" :key="p.label" role="button" tabindex="0" :aria-disabled="!canPickDay(p.value, min, max) || undefined" :class="presetClass(p.value, val, min, max)" @click="pick(p.value)" @keydown.enter="pick(p.value)">{{ p.label }}</span></div><div class="dp-c"><div class="dp-m"><span>{{ monthTitle(view) }}</span><span><svg :class="cx('ic', !canShift(view, -1, min, max) && 'off')" viewBox="0 0 24 24" role="button" tabindex="-1" :aria-disabled="!canShift(view, -1, min, max) || undefined" aria-label="上個月" @click="shift(-1)" v-html="MONTH_PREV" /><svg :class="cx('ic', !canShift(view, 1, min, max) && 'off')" viewBox="0 0 24 24" role="button" tabindex="-1" :aria-disabled="!canShift(view, 1, min, max) || undefined" aria-label="下個月" @click="shift(1)" v-html="MONTH_NEXT" /></span></div><div ref="grid" class="dp-g" role="grid" tabindex="0" :aria-label="monthTitle(view)" @keydown="onGridKey"><i ref="sel" class="dp-sel" /><b v-for="w in WEEK.split('')" :key="w">{{ w }}</b><template v-for="(d, i) in cells" :key="d ?? 'x' + i"><span v-if="d === null" aria-hidden="true" /><span v-else role="gridcell" :aria-selected="d === val" :aria-disabled="!canPickDay(d, min, max) || undefined" :class="dayClass(d, val, today, min, max)" @click="pick(d)">{{ fromISO(d).getDate() }}</span></template></div></div></div></div>
</template>
