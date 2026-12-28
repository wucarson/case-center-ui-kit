<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { flipRows, measureRows, nextSort, rowClass, selectAllLabel, selectAllState, selectCols, selectRowLabel, sortRows, thState, toggleAll, toggleKey, type TableColumn, type TableSort } from '@wucarson/amoebic-core/table';
import { dataState } from '@wucarson/amoebic-core/state';
import Checkbox from './Checkbox.vue';
import DataBlank from './DataBlank.vue';
import DataNote from './DataNote.vue';
import DueCell from './DueCell.vue';
import SortTh from './SortTh.vue';
import type { StyleProp } from './util';

export type TableRow = Record<string, string | number | boolean | undefined> & { key?: string; closed?: boolean };

/**
 * 資料表格：點表頭排序，換順序時各列滑到新位置；到期欄自動標逾期與即將到期。v-model:sort。規則在 core/table.ts。
 * 勾選：selectable＋v-model:selected（勾選列的 key；key 是 row.key，沒給用第一欄的值），表頭可全選本頁。
 * 自訂儲存格：插槽 #cell-欄位key="{ row, value }"，例：<template #cell-status="{ row }"><StatusBadge … /></template>
 */
const props = withDefaults(defineProps<{
  /** 表格名稱（讀屏用） */
  label: string;
  columns: TableColumn[];
  rows: TableRow[];
  /** 載入骨架的列數，預設 5；給平常的每頁筆數，載入後高度就不會跳 */
  loadingRows?: number;
  /** 排序狀態；沒給就由表格自己記 */
  sort?: TableSort;
  /** 欄寬（grid-template-columns），預設照展示牆 */
  cols?: string;
  /** 顯示表頭列 */
  header?: boolean;
  /** 到期欄的「今天」 */
  today?: string;
  /** 第一欄加核取方塊，表頭可全選本頁；搭配表格上方的批次列（bulk-bar 積木） */
  selectable?: boolean;
  /** 勾選列的 key（v-model:selected）；沒給就由表格自己記 */
  selected?: string[];
  /** 載入中：還沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 */
  loading?: boolean;
  /** 載入失敗：true 或說明文字。已有資料時保留資料，下方加一行提示 */
  error?: boolean | string;
  /** 沒有資料時的文字，預設「目前沒有資料」；空字串＝不顯示空狀態 */
  emptyText?: string;
  /** 按「重試」（@retry）；沒給就不顯示按鈕 */
  onRetry?: () => void;
  style?: StyleProp;
}>(), { header: true, loadingRows: 5 });
const state = computed(() => dataState({ loading: props.loading, error: props.error, emptyText: props.emptyText, empty: !props.rows.length }));
const emit = defineEmits<{ 'update:sort': [TableSort]; 'update:selected': [string[]] }>();
const ownSel = ref<string[]>([]);
const sel = computed(() => props.selected ?? ownSel.value);
const setSel = (v: string[]) => { if (!props.selected) ownSel.value = v; emit('update:selected', v); };
const own = ref<TableSort>({ key: null, dir: 'asc' });
const cur = computed(() => props.sort ?? own.value);
const root = ref<HTMLElement>();
const keyOf = (r: TableRow) => String(r.key ?? r[props.columns[0]?.key]);
const sorted = computed(() => sortRows(props.rows, cur.value));
const grid = computed(() => (props.selectable ? (props.cols ? { gridTemplateColumns: selectCols(props.cols) } : undefined) : props.cols ? { gridTemplateColumns: props.cols } : undefined));
const keys = computed(() => sorted.value.map(keyOf));
const all = computed(() => selectAllState(sel.value, keys.value));
let before = new Map<string, DOMRect>();
watch(() => sorted.value.map(keyOf).join('|'), async () => { await nextTick(); flipRows(root.value, before); before = new Map(); });
const sortBy = (key: string) => {
  before = measureRows(root.value);
  const next = nextSort(cur.value, key);
  if (!props.sort) own.value = next;
  emit('update:sort', next);
};
</script>

<template>
  <div ref="root" :class="['tb', { sel: selectable }]" role="table" :aria-label="label" :aria-busy="loading || undefined" :style="style as any"><div v-if="header" :class="rowClass(true)" role="row" :style="grid"><div v-if="selectable" class="tb-ck" role="columnheader"><Checkbox :checked="all === 'on'" :indeterminate="all === 'some'" :aria-label="selectAllLabel(sel, keys)" @update:checked="setSel(toggleAll(sel, keys))" /></div><template v-for="c in columns" :key="c.key"><SortTh v-if="c.sortable" :label="c.label" :state="thState(cur, c.key)" @sort="sortBy(c.key)" /><span v-else role="columnheader" :class="c.cell === 'nm' ? 'nm' : undefined">{{ c.label }}</span></template></div><i v-if="state.busy" class="dst-l" aria-hidden="true" /><template v-if="state.view === 'load'"><div v-for="k in loadingRows" :key="'load' + k" class="tr dst-r" aria-hidden="true" :style="grid"><div v-if="selectable" class="tb-ck" /><span v-for="c in columns" :key="c.key" :class="c.cell"><i class="shim" /></span></div></template><DataBlank v-else-if="state.view !== 'ready'" kind="table" :state="state" :error="error" :empty-text="emptyText" :on-retry="onRetry" /><div v-for="(r, i) in sorted" :key="keyOf(r)" :data-k="keyOf(r)" :class="rowClass(false, selectable && sel.includes(keyOf(r)))" role="row" :style="!header && i === 0 ? { ...grid, borderTop: 0 } : grid"><div v-if="selectable" class="tb-ck" role="cell"><Checkbox :checked="sel.includes(keyOf(r))" :aria-label="selectRowLabel(keyOf(r))" @update:checked="setSel(toggleKey(sel, keyOf(r)))" /></div><template v-for="c in columns" :key="c.key"><DueCell v-if="c.cell === 'due'" :due="String(r[c.key] ?? '')" :today="today" :closed="!!r.closed" in-row /><span v-else :class="c.cell" role="cell"><slot :name="'cell-' + c.key" :row="r" :value="r[c.key]">{{ r[c.key] }}</slot></span></template></div><DataNote v-if="state.note" in-table :error="error" :on-retry="onRetry" /></div>
</template>
