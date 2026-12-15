<script setup lang="ts">
import { DATA_EMPTY, dataListClass, isEmptyValue, type DataItem } from '@wucarson/amoebic-core/datalist';

/** 描述清單：一件事的「欄位：值」；沒有值顯示「—」、讀屏念「未填」。規則在 core/datalist.ts。 */
defineProps<{
  items: DataItem[];
  /** 每列之間細線 */
  ruled?: boolean;
  /** 欄位在上、值在下，依寬度自動分欄 */
  stacked?: boolean;
}>();
</script>

<template>
  <dl :class="dataListClass(ruled, stacked)"><div v-for="(it, i) in items" :key="i"><dt>{{ it.label }}</dt><dd v-if="isEmptyValue(it.value)" class="none"><span aria-hidden="true">—</span><span class="sr-t">{{ DATA_EMPTY }}</span></dd><dd v-else>{{ it.value }}</dd></div></dl>
</template>
