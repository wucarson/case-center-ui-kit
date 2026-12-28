<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  STATUS_FILTER_LABEL, STATUS_ORDER, STATUS_WORD, bindStatusGrid, statusCellClass, statusCellText, statusCount, statusDim, statusGridClass, statusMarkClass, statusNameClass, statusSort, statusTip,
  type DeviceStatus, type StatusGridItem, type StatusGridSize,
} from '@wucarson/amoebic-core/statusgrid';

/** 狀態燈格：一格一台設備的目前狀態，點數量可篩選。規則在 core/statusgrid.ts。 */
const props = withDefaults(defineProps<{
  /** 這組設備的名稱（讀屏），例：逆變器狀態 */
  label: string;
  items: StatusGridItem[];
  /** sm：只有符號（100 台以上）；md：名稱；lg：名稱＋數值（20 台以下） */
  size?: StatusGridSize;
  /** 篩選中的狀態（v-model:filter）；null＝全部 */
  filter?: DeviceStatus | null;
  /** 選中的設備 id */
  selected?: string | null;
  /** severity：異常排前面；預設照原順序（位置固定） */
  sort?: 'severity';
  /** 上方的狀態數量 */
  showCounts?: boolean;
}>(), { filter: undefined, showCounts: true });
const emit = defineEmits<{ 'update:filter': [filter: DeviceStatus | null]; select: [item: StatusGridItem] }>();
const on = ref<DeviceStatus | null>(props.filter ?? null);
watch(() => props.filter, (v) => { if (v !== undefined) on.value = v; });
const pick = (s: DeviceStatus) => { const v = on.value === s ? null : s; if (props.filter === undefined) on.value = v; emit('update:filter', v); };
const ul = ref<HTMLUListElement>(), tip = ref<HTMLSpanElement>();
let stop: (() => void) | undefined;
onMounted(() => { stop = bindStatusGrid(ul.value!, tip.value); });
onBeforeUnmount(() => stop?.());
</script>

<template>
  <div class="sgd-w"><div v-if="showCounts" class="sgd-f" role="group" :aria-label="STATUS_FILTER_LABEL"><button v-for="s in STATUS_ORDER" :key="s" type="button" class="sgd-b" :aria-pressed="on === s" :disabled="!statusCount(items, s) && on !== s" @click="pick(s)"><i :class="statusMarkClass(s)" aria-hidden="true"></i>{{ STATUS_WORD[s] }}<b>{{ statusCount(items, s) }}</b></button></div><ul ref="ul" :class="statusGridClass(size)" :aria-label="label"><li v-for="i in statusSort(items, sort)" :key="i.id"><button type="button" :class="statusCellClass(i, statusDim(i, on))" :data-tip="statusTip(i, size)" :aria-pressed="selected === i.id" :disabled="statusDim(i, on)" @click="emit('select', i)"><i :class="statusMarkClass(i.status)" aria-hidden="true"></i><span :class="statusNameClass(size)">{{ i.name }}</span><span class="sr-t">{{ statusCellText(i, size) }}</span><span v-if="size === 'lg'" class="sgd-v">{{ i.value || '—' }}</span></button></li></ul><span ref="tip" class="tt fix" aria-hidden="true"></span></div>
</template>
