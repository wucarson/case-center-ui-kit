<script setup lang="ts">
import { DATA_EMPTY, dataListClass, isEmptyValue, type DataItem, type DataValueSize } from '@wucarson/amoebic-core/datalist';

/** 描述清單：一件事的「欄位：值」；沒有值顯示「—」、讀屏念「未填」。規則在 core/datalist.ts。 */
defineProps<{
  items: DataItem[];
  /** 每列之間細線 */
  ruled?: boolean;
  /** 欄位在上、值在下，依寬度自動分欄 */
  stacked?: boolean;
  /** 數值放大：lg＝16px（左右排的摘要）、xl＝20px（多欄堆疊的重點數值） */
  valueSize?: DataValueSize;
}>();
</script>

<template>
  <dl :class="dataListClass(ruled, stacked, valueSize)"><div v-for="(it, i) in items" :key="i"><dt>{{ it.label }}</dt><dd v-if="isEmptyValue(it.value)" class="none"><span aria-hidden="true">—</span><span class="sr-t">{{ DATA_EMPTY }}</span></dd><dd v-else>{{ it.unit ? it.value + ' ' : it.value }}<small v-if="it.unit">{{ it.unit }}</small></dd></div></dl>
</template>
